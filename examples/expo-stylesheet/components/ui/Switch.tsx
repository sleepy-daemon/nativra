/**
 * Nativra — Switch (React Native StyleSheet)
 * @version 0.2.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add switch
 */
import React from "react";
import { StyleSheet, type ColorValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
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
      style={[styles.track, { backgroundColor: track }, disabled && styles.disabled, style]}
      {...props}
    >
      <MotionView
        style={[styles.knob, { backgroundColor: thumbColor ?? (value ? c["primary-foreground"] : c["muted-foreground"]) }, travel]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 52, height: 32, borderRadius: 16 },
  knob: { position: "absolute", left: 4, top: 4, width: 24, height: 24, borderRadius: 12 },
  disabled: { opacity: 0.5 },
});
