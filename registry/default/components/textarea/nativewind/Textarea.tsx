/** Nativra — Textarea (NativeWind). Install: npx nativra-cli add textarea */
import React from "react";
import { Text, TextInput, type TextInputProps } from "react-native";
import { field, useThemeColors } from "@/hooks/use-theme-colors";
import { Enter, MotionView } from "@/components/ui/Pressable";
import { useShake } from "@/hooks/use-elastic";

export interface TextareaProps extends TextInputProps {
  label?: string;
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  rows?: number;
}

export function Textarea({
  label,
  error = false,
  errorMessage,
  disabled = false,
  rows = 4,
  className = "",
  style,
  onFocus,
  onBlur,
  ...rest
}: TextareaProps) {
  const palette = useThemeColors();
  const [focused, setFocused] = React.useState(false);
  const shake = useShake(error && (errorMessage || true));
  return (
    <MotionView style={shake} className="w-full sp-gap-1.5">
      {label ? (
        <Text className="type-sm weight-label text-foreground">{label}</Text>
      ) : null}
      <TextInput
        multiline
        numberOfLines={rows}
        textAlignVertical="top"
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
        style={[focused ? field(palette, true) : null, error ? { borderColor: palette.destructive } : null, style]}
        className={`field min-h-[96px] rounded-control sp-p-4 type-base text-foreground ${disabled ? "opacity-50" : ""} ${className}`}
        {...rest}
      />
      {error && errorMessage ? <Enter from={-6}><Text accessibilityLiveRegion="polite" className="type-sm text-destructive">{errorMessage}</Text></Enter> : null}
    </MotionView>
  );
}

