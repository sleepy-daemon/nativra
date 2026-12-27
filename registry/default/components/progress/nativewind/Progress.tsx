/**
 * Nativra — Progress (NativeWind)
 * @version 0.2.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add progress
 */
import React, { useEffect, useState } from "react";
import { View, type ViewProps } from "react-native";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView } from "@/components/ui/Pressable";

export type ProgressSize = "sm" | "md" | "lg";
export type ProgressVariant = "default" | "primary" | "success" | "destructive";

export interface ProgressProps extends ViewProps {
  value?: number; // 0 to 100
  size?: ProgressSize;
  variant?: ProgressVariant;
  className?: string;
}

const HEIGHT_CLASSES: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

const FILL_CLASSES: Record<ProgressVariant, string> = {
  default: "bg-foreground",
  primary: "bg-primary",
  success: "bg-success",
  destructive: "bg-destructive",
};

export function Progress({
  value = 0,
  size = "md",
  variant = "primary",
  className = "",
  ...props
}: ProgressProps) {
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
      className={`w-full rounded-full bg-muted overflow-hidden ${HEIGHT_CLASSES[size]} ${className}`.trim()}
      {...props}
    >
      {/* Reaches past the start edge, so a bounce never shows a gap there. */}
      <MotionView
        className={`absolute inset-y-0 -left-10 right-0 rounded-full ${FILL_CLASSES[variant]}`}
        style={width > 0 ? { transform: [slide!] } : { width: "0%" }}
      />
    </View>
  );
}

