/**
 * Nativra — Tabs (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add tabs
 */
import React, { useState } from "react";
import { View, Text, type ViewProps } from "react-native";
import { sp } from "@/hooks/use-theme-colors";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView, Pop, Pressable } from "@/components/ui/Pressable";

export interface TabItem {
  value: string;
  label: string;
  badge?: string | number;
}

export interface TabsProps extends ViewProps {
  value: string;
  onValueChange: (value: string) => void;
  items: TabItem[];
  variant?: "pill" | "underline";
  className?: string;
}

export function Tabs({
  value,
  onValueChange,
  items,
  variant = "pill",
  className = "",
  ...props
}: TabsProps) {
  const isPill = variant === "pill";
  const [width, setWidth] = useState(0);
  const inset = isPill ? sp(4) : 0;
  const itemWidth = Math.max(0, width - inset * 2) / Math.max(1, items.length);
  const activeIndex = items.findIndex((tab) => tab.value === value);
  const travel = useTravel(Math.max(0, activeIndex) * itemWidth, itemWidth);

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
      className={`w-full flex-row items-center ${
        isPill
          ? "sp-p-1 rounded-control bg-muted"
          : "border-b border-border"
      } ${className}`.trim()}
      {...props}
    >
      {itemWidth > 0 && activeIndex >= 0 ? (
        <MotionView
          className={isPill ? "absolute rounded-control bg-background" : "absolute h-[3px] rounded-full bg-primary"}
          style={[{ left: inset, width: itemWidth }, isPill ? { top: inset, bottom: inset } : { bottom: -1 }, travel]}
        />
      ) : null}
      {items.map((tab) => {
        const isSelected = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }} aria-selected={isSelected}
            onPress={() => onValueChange(tab.value)}
            // The pill's 4pt padding makes up the rest of the 44pt touch target.
            hitSlop={{ top: 4, bottom: 4 }}
            className={`flex-1 items-center justify-center flex-row sp-px-2 sp-gap-1.5 ${isPill ? "min-h-[36px]" : "min-h-[44px]"}`}
          >
            <Text
              numberOfLines={1}
              className={`shrink type-sm weight-label ${
                isSelected
                  ? "text-foreground weight-title"
                  : "text-muted-foreground"
              }`}
            >
              {tab.label}
            </Text>

            {tab.badge !== undefined && (
              <Pop value={tab.badge}
                className={`sp-px-1.5 py-px rounded-full ${
                  isSelected
                    ? "bg-primary/10"
                    : "bg-background"
                }`}
              >
                <Text
                  className={`type-2xs weight-title ${
                    isSelected
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {tab.badge}
                </Text>
              </Pop>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

