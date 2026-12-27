/** Nativra — RadioGroup (NativeWind). Install: npx nativra-cli add radio-group */
import React from "react";
import { Text, View } from "react-native";
import { usePop } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface RadioOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

/** The selected option's dot: bounces in when the choice moves here. */
function RadioDot({ selected }: { selected: boolean }) {
  const pop = usePop(selected);
  return selected ? <MotionView className="h-2.5 w-2.5 rounded-full bg-primary" style={pop} /> : null;
}

export function RadioGroup({
  options,
  value,
  onValueChange,
  disabled = false,
}: RadioGroupProps) {
  return (
    <View accessibilityRole="radiogroup" className="w-full sp-gap-3">
      {options.map((opt) => {
        const isSelected = opt.value === value;
        const isDisabled = disabled || opt.disabled;

        return (
          <Pressable feedback="sink"
            key={opt.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled: isDisabled }} aria-checked={isSelected}
            onPress={() => !isDisabled && onValueChange(opt.value)}
            disabled={isDisabled}
            className={`flex-row items-start sp-gap-3 rounded-control border-[1.5px] bg-primary/[0.07] sp-p-3.5 ${
              isSelected ? "border-primary" : "border-transparent"
            } ${isDisabled ? "opacity-50" : ""}`}
          >
            {/* Radio Circle */}
            <View
              className={`mt-0.5 h-5 w-5 rounded-full border-2 items-center justify-center ${
                isSelected ? "border-primary" : "border-muted-foreground"
              }`}
            >
              <RadioDot selected={isSelected} />
            </View>

            {/* Labels */}
            <View className="flex-1">
              <Text className="type-base weight-label text-foreground">
                {opt.label}
              </Text>
              {opt.description ? (
                <Text className="mt-0.5 type-sm text-muted-foreground">
                  {opt.description}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

