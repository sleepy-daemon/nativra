/**
 * Nativra — Switch (NativeWind)
 * @version 0.2.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add switch
 */
import React from "react";
import { type ColorValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface SwitchProps extends Omit<ViewProps, "children" | "style" | "onBlur" | "onFocus"> {
  value: boolean;
  onValueChange: (val: boolean) => void;
  disabled?: boolean;
  /** Track colors when off and on (default: the theme's input and primary) */
  trackColor?: { false?: ColorValue | null; true?: ColorValue | null };
  thumbColor?: ColorValue;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

/** How far the knob slides: the 52 dp track minus the 24 dp knob and 4 dp on each side. */
const TRAVEL = 20;

export function Switch({
  value,
  onValueChange,
  disabled = false,
  trackColor,
  thumbColor,
  style,
  className = "",
  ...props
}: SwitchProps) {
  const c = useThemeColors();
  const travel = useTravel(value ? TRAVEL : 0, TRAVEL);
  const track = value ? (trackColor?.true ?? c.primary) : (trackColor?.false ?? c.input);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }} aria-checked={value}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      // 32pt tall + 6pt above and below = the 44pt minimum touch target
      hitSlop={6}
      className={`h-8 w-[52px] rounded-full ${disabled ? "opacity-50" : ""} ${className}`.trim()}
      style={[{ backgroundColor: track }, style]}
      {...props}
    >
      <MotionView
        className="absolute left-1 top-1 h-6 w-6 rounded-full"
        style={[{ backgroundColor: thumbColor ?? (value ? c["primary-foreground"] : c["muted-foreground"]) }, travel]}
      />
    </Pressable>
  );
}
