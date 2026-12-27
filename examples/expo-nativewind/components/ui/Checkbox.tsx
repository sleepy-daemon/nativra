/**
 * Nativra — Checkbox (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add checkbox
 */
import React from "react";
import { Text } from "react-native";
import { Check } from "lucide-react-native";
import { usePop } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";
import { useThemeColors } from "@/hooks/use-theme-colors";

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  accessibilityLabel?: string;
}

export function Checkbox({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  className = "",
  accessibilityLabel,
}: CheckboxProps) {
  const palette = useThemeColors();
  const pop = usePop(checked);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }} aria-checked={checked}
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      hitSlop={{ left: 12, right: 12 }}
      className={`min-h-[44px] flex-row items-center ${disabled ? "opacity-50" : ""} ${className}`.trim()}
    >
      <MotionView
        style={pop}
        className={`h-[22px] w-[22px] rounded-small border-[1.5px] items-center justify-center ${
          checked
            ? "bg-primary border-primary"
            : "border-muted-foreground bg-transparent"
        }`}
      >
        {checked ? <Check size={16} strokeWidth={3} color={palette["primary-foreground"]} /> : null}
      </MotionView>
      {label ? (
        <Text className="ml-2.5 shrink type-base text-foreground">
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

