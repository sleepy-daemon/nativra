/**
 * Nativra — Spinner (NativeWind)
 * @version 0.2.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add spinner
 */
import React from "react";
import { ActivityIndicator, type ActivityIndicatorProps } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends Omit<ActivityIndicatorProps, "size"> {
  size?: SpinnerSize;
  className?: string;
}

const SIZE_MAP: Record<SpinnerSize, "small" | "large"> = {
  sm: "small",
  // "small" drawn 1.4 times larger: the platform spinner has no middle size.
  md: "small",
  lg: "large",
};

export function Spinner({
  size = "md",
  color,
  className = "",
  style,
  ...props
}: SpinnerProps) {
  const c = useThemeColors();
  return (
    <ActivityIndicator
      size={SIZE_MAP[size]}
      color={color ?? c.foreground}
      className={className}
      style={[size === "md" && { margin: 4, transform: [{ scale: 1.4 }] }, style]}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      {...props}
    />
  );
}

