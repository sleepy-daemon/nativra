/** Nativra — Textarea (StyleSheet). Install: npx nativra-cli add textarea */
import React from "react";
import { StyleSheet, Text, TextInput, type TextInputProps } from "react-native";
import { type ThemeColors, field, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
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
  style,
  onFocus,
  onBlur,
  ...rest
}: TextareaProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const fg = c.foreground;
  const [focused, setFocused] = React.useState(false);

  const shake = useShake(error && (errorMessage || true));
  return (
    <MotionView style={[styles.wrap, shake]}>
      {label ? <Text style={[styles.label, { color: fg }]}>{label}</Text> : null}
      <TextInput
        multiline
        numberOfLines={rows}
        textAlignVertical="top"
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
          styles.textarea,
          field(c, focused),
          { color: fg },
          error && { borderColor: c.destructive },
          disabled && styles.disabled,
          style,
        ]}
        {...rest}
      />
      {error && errorMessage ? <Enter from={-6}><Text accessibilityLiveRegion="polite" style={styles.error}>{errorMessage}</Text></Enter> : null}
    </MotionView>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  wrap: { width: "100%", gap: sp(6) },
  label: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label },
  textarea: { minHeight: sp(96), borderRadius: themeStyle.radius.control, padding: sp(16), fontSize: ts(16) },
  disabled: { opacity: 0.5 },
  error: { fontSize: ts(14), color: c.destructive },
});

