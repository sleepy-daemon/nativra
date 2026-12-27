/**
 * Nativra — Badge (React Native StyleSheet)
 * @version 0.4.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Install: npx nativra-cli add badge
 */
import React from "react";
import { Text, StyleSheet, type StyleProp, type ViewStyle, type TextStyle } from "react-native";
import { type ThemeColors, alpha, useThemeColors, ts, sp, themeStyle } from "@/hooks/use-theme-colors";
import { usePop } from "@/hooks/use-elastic";
import { MotionView } from "@/components/ui/Pressable";

type BadgeVariant = "default" | "primary" | "secondary" | "destructive" | "outline";
type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Extra styles for the container */
  style?: StyleProp<ViewStyle>;
}

const styles = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", borderRadius: 999, alignSelf: "flex-start" },
  sm:  { paddingHorizontal: sp(8), paddingVertical: sp(2) },
  md:  { paddingHorizontal: sp(10), paddingVertical: sp(4) },
  lg:  { paddingHorizontal: sp(12), paddingVertical: sp(4) },
  textSm: { fontSize: ts(11), fontWeight: themeStyle.fontWeight.label },
  textMd: { fontSize: ts(12), fontWeight: themeStyle.fontWeight.label },
  textLg: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label },
});

function getContainerStyle(variant: BadgeVariant, c: ThemeColors): ViewStyle {
  const map: Record<BadgeVariant, ViewStyle> = {
    default:     { backgroundColor: c.foreground },
    primary:     { backgroundColor: alpha(c.primary, 0.1) },
    secondary:   { backgroundColor: c.muted },
    destructive: { backgroundColor: alpha(c.destructive, 0.1) },
    outline:     { borderWidth: themeStyle.borderWidth, borderColor: c.input, backgroundColor: "transparent" },
  };
  return map[variant];
}

function getLabelStyle(variant: BadgeVariant, c: ThemeColors): TextStyle {
  const map: Record<BadgeVariant, TextStyle> = {
    default:     { color: c.background },
    primary:     { color: c.primary },
    secondary:   { color: c.foreground },
    destructive: { color: c.destructive },
    outline:     { color: c.foreground },
  };
  return map[variant];
}

export function Badge({ label, variant = "default", size = "md", style }: BadgeProps) {
  const c = useThemeColors();
  const pop = usePop(label, true);
  const sizeStyle = size === "sm" ? styles.sm : size === "lg" ? styles.lg : styles.md;
  const textSizeStyle = size === "sm" ? styles.textSm : size === "lg" ? styles.textLg : styles.textMd;

  return (
    <MotionView style={[styles.base, getContainerStyle(variant, c), sizeStyle, style, pop]}>
      <Text style={[getLabelStyle(variant, c), textSizeStyle]}>{label}</Text>
    </MotionView>
  );
}

