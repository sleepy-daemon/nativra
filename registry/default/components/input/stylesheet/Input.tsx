/** Nativra — Input (StyleSheet). Install: npx nativra-cli add input */
import React from "react";
import { StyleSheet, Text, TextInput, type TextInputProps } from "react-native";
import { type ThemeColors, field, sp, themeStyle, ts, useThemeColors } from "@/hooks/use-theme-colors";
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
  { label, error = false, errorMessage, disabled = false, style, onFocus, onBlur, ...rest },
  ref
) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const [focused, setFocused] = React.useState(false);
  const shake = useShake(error && (errorMessage || true));
  return (
    <MotionView style={[styles.wrap, shake]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        editable={!disabled}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        placeholderTextColor={c["muted-foreground"]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          field(c, focused),
          error && { borderColor: c.destructive },
          disabled && styles.disabled,
          style,
        ]}
        {...rest}
      />
      {error && errorMessage ? <Enter from={-6}><Text accessibilityLiveRegion="polite" style={styles.error}>{errorMessage}</Text></Enter> : null}
    </MotionView>
  );
});

const createStyles = (c: ThemeColors) => StyleSheet.create({
  wrap: { width: "100%", gap: sp(6) },
  label: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c.foreground },
  input: {
    minHeight: themeStyle.control.height,
    borderRadius: themeStyle.radius.control,
    paddingHorizontal: sp(16),
    paddingVertical: sp(10),
    fontSize: ts(16),
    color: c.foreground,
  },
  disabled: { opacity: 0.5 },
  error: { fontSize: ts(14), color: c.destructive },
});
