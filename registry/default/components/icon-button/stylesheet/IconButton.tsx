import * as React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle } from "react-native";
import { type ThemeColors, useThemeColors, themeStyle } from "@/hooks/use-theme-colors";
import { Pop, Pressable } from "@/components/ui/Pressable";

export type IconButtonVariant = "default" | "primary" | "secondary" | "destructive" | "outline" | "ghost";
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends Omit<PressableProps, "children"> {
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  roundedFull?: boolean;
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  variant = "default",
  size = "md",
  roundedFull = false,
  loading = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  children,
  style,
  onPress,
  ...props
}: IconButtonProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      hitSlop={size === "sm" ? 4 : 0}
      style={[
        styles.base,
        styles[size],
        styles[variant],
        roundedFull && styles.full,
        (disabled || loading) && styles.disabled,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <Pop value onMount><ActivityIndicator
          size="small"
          color={variant === "outline" || variant === "ghost" ? c["muted-foreground"] : variant === "default" ? c.background : variant === "destructive" ? c["destructive-foreground"] : c["primary-foreground"]}
        /></Pop>
      ) : (
        children
      )}
    </Pressable>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
  },
  sm: {
    width: 36,
    height: 36,
    borderRadius: themeStyle.radius.button,
  },
  md: {
    width: 44,
    height: 44,
    borderRadius: themeStyle.radius.button,
  },
  lg: {
    width: 52,
    height: 52,
    borderRadius: themeStyle.radius.button,
  },
  full: {
    borderRadius: 9999,
  },
  default: {
    backgroundColor: c.foreground,
  },
  primary: {
    backgroundColor: c.primary,
  },
  secondary: {
    backgroundColor: c.muted,
  },
  destructive: {
    backgroundColor: c.destructive,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: themeStyle.borderWidth,
    borderColor: c.input,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  disabled: {
    opacity: 0.5,
  },
});

