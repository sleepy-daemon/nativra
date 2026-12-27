/**
 * Nativra — Checkbox (React Native StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add checkbox
 */
import React from "react";
import { Text, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { Check } from "lucide-react-native";
import { useThemeColors, themeStyle, ts } from "@/hooks/use-theme-colors";
import { usePop } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Checkbox({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  style,
  accessibilityLabel,
}: CheckboxProps) {
  const c = useThemeColors();
  const pop = usePop(checked);
  const activeColor = c.primary;
  const inactiveBorder = c["muted-foreground"];
  const checkColor = c["primary-foreground"];
  const labelColor = c.foreground;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }} aria-checked={checked}
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      hitSlop={{ left: 12, right: 12 }}
      style={[styles.container, disabled && styles.disabled, style]}
    >
      <MotionView
        style={[
          styles.box,
          checked
            ? { backgroundColor: activeColor, borderColor: activeColor }
            : { borderColor: inactiveBorder, backgroundColor: "transparent" },
          pop,
        ]}
      >
        {checked ? <Check size={16} strokeWidth={3} color={checkColor} /> : null}
      </MotionView>
      {label ? (
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: themeStyle.radius.small,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flexShrink: 1,
    marginLeft: 10,
    fontSize: ts(16),
  },
  disabled: {
    opacity: 0.5,
  },
});

