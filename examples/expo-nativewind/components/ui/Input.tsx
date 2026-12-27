/** Nativra — Input (NativeWind). Install: npx nativra-cli add input */
import React from "react";
import { Text, TextInput, type TextInputProps } from "react-native";
import { field, useThemeColors } from "@/hooks/use-theme-colors";
import { Enter, MotionView } from "@/components/ui/Pressable";
import { useShake } from "@/hooks/use-elastic";

export interface InputProps extends TextInputProps {
  label?: string;
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
}

/** Forwards its ref to the TextInput, so forms can focus the next field (React 18 and 19). */
export const Input = React.forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(function Input(
  { label, error = false, errorMessage, disabled = false, style, className = "", onFocus, onBlur, ...rest },
  ref
) {
  const palette = useThemeColors();
  const [focused, setFocused] = React.useState(false);
  const shake = useShake(error && (errorMessage || true));
  return (
    <MotionView style={shake} className="w-full sp-gap-1.5">
      {label ? <Text className="type-sm weight-label text-foreground">{label}</Text> : null}
      <TextInput
        ref={ref}
        editable={!disabled}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        placeholderTextColor={palette["muted-foreground"]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        // `field` is the resting look; the focus and error rings are drawn in JS.
        className={[
          "field rounded-control min-h-control sp-px-4 sp-py-2.5 type-base text-foreground",
          disabled ? "opacity-50" : "",
          // Added to the field's classes, never replacing them.
          className,
        ].join(" ")}
        style={[focused ? field(palette, true) : null, error ? { borderColor: palette.destructive } : null, style]}
        {...rest}
      />
      {error && errorMessage ? <Enter from={-6}><Text accessibilityLiveRegion="polite" className="type-sm text-destructive">{errorMessage}</Text></Enter> : null}
    </MotionView>
  );
});
