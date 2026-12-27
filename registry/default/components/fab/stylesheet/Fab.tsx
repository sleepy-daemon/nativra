import * as React from "react";
import {
  Text,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle } from "react-native";
import { type ThemeColors, useThemeColors, elevation, ts, sp, themeStyle } from "@/hooks/use-theme-colors";
import { Pressable } from "@/components/ui/Pressable";
import { usePop } from "@/hooks/use-elastic";

export type FabVariant = "primary" | "secondary" | "accent";
export type FabSize = "sm" | "md" | "lg";
export type FabPosition = "bottom-right" | "bottom-left" | "bottom-center";

export interface FabProps extends Omit<PressableProps, "children"> {
  accessibilityLabel: string;
  variant?: FabVariant;
  size?: FabSize;
  position?: FabPosition;
  label?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Fab({
  variant = "primary",
  size = "md",
  position = "bottom-right",
  label,
  children,
  accessibilityLabel,
  disabled,
  style,
  onPress,
  ...props
}: FabProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const isExtended = Boolean(label);

  const pop = usePop(true, true);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label || "Action"}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={size === "sm" ? 2 : undefined}
      style={[
        styles.base,
        styles[size],
        styles[variant],
        styles[position],
        isExtended && styles.extended,
        disabled && styles.disabled,
        style,
        pop,
      ]}
      {...props}
    >
      {children}
      {label && <Text style={[styles.labelText, { color: variant === "secondary" ? c.background : variant === "accent" ? c["success-foreground"] : c["primary-foreground"] }]}>{label}</Text>}
    </Pressable>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  base: {
    position: "absolute",
    zIndex: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    ...elevation("raised"),
  },
  sm: { width: 40, height: 40 },
  md: { width: 56, height: 56 },
  lg: { width: 64, height: 64 },
  extended: { width: "auto", paddingHorizontal: sp(20), gap: sp(8) },
  primary: { backgroundColor: c.primary },
  secondary: { backgroundColor: c.foreground },
  accent: { backgroundColor: c.success },
  "bottom-right": { bottom: 24, right: 24 },
  "bottom-left": { bottom: 24, left: 24 },
  "bottom-center": { bottom: 24, alignSelf: "center" },
  labelText: {
    fontWeight: themeStyle.fontWeight.label,
    fontSize: ts(16),
  },
  disabled: {
    opacity: 0.5,
  },
});

