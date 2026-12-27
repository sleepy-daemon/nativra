/**
 * Nativra — Progress (StyleSheet)
 * @version 0.2.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add progress --target stylesheet
 */
import React, { useEffect, useState } from "react";
import { View, StyleSheet, type ViewProps } from "react-native";
import { type ThemeColors, useThemeColors } from "@/hooks/use-theme-colors";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView } from "@/components/ui/Pressable";

export type ProgressSize = "sm" | "md" | "lg";
export type ProgressVariant = "default" | "primary" | "success" | "destructive";

export interface ProgressProps extends ViewProps {
  value?: number; // 0 to 100
  size?: ProgressSize;
  variant?: ProgressVariant;
}

const HEIGHTS: Record<ProgressSize, number> = {
  sm: 6,
  md: 10,
  lg: 16,
};

const COLORS = (c: ThemeColors): Record<ProgressVariant, string> => ({
  default: c.foreground,
  primary: c.primary,
  success: c.success,
  destructive: c.destructive,
});

export function Progress({
  value = 0,
  size = "md",
  variant = "primary",
  style,
  ...props
}: ProgressProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const clamped = Math.min(100, Math.max(0, value));
  const [width, setWidth] = useState(0);
  // Starts empty, and fills once its size is known.
  const [filled, setFilled] = useState(0);
  useEffect(() => {
    if (width > 0) setFilled(clamped);
  }, [width, clamped]);
  // The fill keeps its size and slides, so it runs on the native driver and its end stays round.
  const [slide] = useTravel((filled / 100 - 1) * width, width).transform;

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      style={[
        styles.track,
        { height: HEIGHTS[size] },
        style,
      ]}
      {...props}
    >
      <MotionView
        style={[
          styles.fill,
          { backgroundColor: COLORS(c)[variant] },
          width > 0 ? { transform: [slide!] } : { width: "0%" },
        ]}
      />
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  track: {
    width: "100%",
    borderRadius: 9999,
    backgroundColor: c.muted,
    overflow: "hidden",
  },
  // Reaches past the start edge, so a bounce never shows a gap there.
  fill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: -40,
    right: 0,
    borderRadius: 9999,
  },
});

