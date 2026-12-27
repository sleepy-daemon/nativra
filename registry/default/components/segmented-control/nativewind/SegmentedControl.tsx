/**
 * Nativra — SegmentedControl (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add segmented-control
 */
import React, { useState } from "react";
import {
  View,
  Text,
  type LayoutChangeEvent,
  type ViewProps,
} from "react-native";
import { sp } from "@/hooks/use-theme-colors";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface SegmentedControlOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<ViewProps, "children"> {
  values?: string[];
  options?: SegmentedControlOption[];
  value: string;
  onValueChange: (value: string) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
}

export function SegmentedControl({
  values,
  options: providedOptions,
  value,
  onValueChange,
  size = "md",
  disabled = false,
  className = "",
  style,
  ...props
}: SegmentedControlProps) {
  const options: SegmentedControlOption[] = React.useMemo(() => {
    if (providedOptions) return providedOptions;
    if (values) return values.map((v) => ({ value: v, label: v }));
    return [];
  }, [providedOptions, values]);

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );

  const [containerWidth, setContainerWidth] = useState(0);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setContainerWidth(w);
  };

  const padding = sp(4);
  const count = options.length || 1;
  const availableWidth = Math.max(0, containerWidth - padding * 2);
  const itemWidth = availableWidth / count;

  const heightClass =
    size === "sm" ? "h-9" : size === "lg" ? "h-[52px]" : "h-11";
  const textClass =
    size === "sm" ? "type-sm" : size === "lg" ? "type-base weight-label" : "type-sm weight-label";

  const travel = useTravel(activeIndex * itemWidth, itemWidth);

  return (
    <View
      onLayout={handleLayout}
      accessibilityRole="tablist"
      className={`relative w-full flex-row items-center rounded-control bg-muted sp-p-1 ${heightClass} ${
        disabled ? "opacity-50" : ""
      } ${className}`.trim()}
      style={style}
      {...props}
    >
      {containerWidth > 0 && count > 0 && (
        <MotionView
          className="rounded-control bg-background"
          style={[{ position: "absolute", top: padding, bottom: padding, left: padding, width: itemWidth }, travel]}
        />
      )}

      {options.map((option, index) => {
        const isSelected = option.value === value;
        const isItemDisabled = disabled || option.disabled;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected, disabled: isItemDisabled }} aria-selected={isSelected}
            accessibilityLabel={option.label}
            disabled={isItemDisabled}
            onPress={() => onValueChange(option.value)}
            hitSlop={size === "sm" ? { top: 8, bottom: 8 } : { top: 4, bottom: 4 }}
            className="flex-1 z-10 h-full flex-row items-center justify-center sp-gap-1.5 sp-px-2"
          >
            {option.icon && <View>{option.icon}</View>}
            <Text
              className={`${textClass} ${
                isSelected
                  ? "text-foreground weight-label"
                  : "text-muted-foreground"
              }`}
              numberOfLines={1}
            >
              {option.label}
            </Text>
            {option.badge !== undefined && (
              <View
                className={`ml-1 rounded-full sp-px-1.5 py-px ${
                  isSelected
                    ? "bg-muted"
                    : "bg-background"
                }`}
              >
                <Text
                  className={`type-2xs weight-title ${
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {option.badge}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

