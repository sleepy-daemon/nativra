/** Nativra — PaginationDots (NativeWind). Install: npx nativra-cli add pagination-dots */
import React from "react";
import { View, type ViewProps } from "react-native";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface PaginationDotsProps extends ViewProps {
  total: number;
  currentIndex: number;
  onDotPress?: (index: number) => void;
  className?: string;
}

/** An 8 dp dot plus the 8 dp gap after it. */
const STEP = 16;

export function PaginationDots({
  total,
  currentIndex,
  onDotPress,
  className = "",
  style,
  ...rest
}: PaginationDotsProps) {
  const safeTotal = Math.max(1, total);
  const travel = useTravel(Math.min(Math.max(currentIndex, 0), safeTotal - 1) * STEP, STEP);

  return (
    <View
      // One element for screen readers. With onDotPress, a swipe up or down changes the page.
      accessible
      accessibilityRole={onDotPress ? "adjustable" : undefined}
      accessibilityLabel={`Page ${currentIndex + 1} of ${safeTotal}`}
      accessibilityValue={{ min: 1, max: safeTotal, now: currentIndex + 1 }}
      accessibilityActions={onDotPress ? [{ name: "increment" }, { name: "decrement" }] : undefined}
      onAccessibilityAction={(e) => {
        const next = currentIndex + (e.nativeEvent.actionName === "increment" ? 1 : e.nativeEvent.actionName === "decrement" ? -1 : 0);
        if (next !== currentIndex && next >= 0 && next < safeTotal) onDotPress?.(next);
      }}
      style={style}
      className={`flex-row items-center justify-center ${className}`}
      {...rest}
    >
      <View className="flex-row items-center gap-2">
        {Array.from({ length: safeTotal }).map((_, idx) => {
          const isActive = idx === currentIndex;
          return (
            <Pressable
              key={idx}
              onPress={() => onDotPress?.(idx)}
              disabled={!onDotPress}
              hitSlop={{ top: 18, bottom: 18, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Go to page ${idx + 1}`}
              accessibilityState={{ selected: isActive }} aria-selected={isActive}
              className="h-2 w-2 rounded-full bg-muted-foreground/40"
            />
          );
        })}
        {/* The active mark: a longer pill that slides over the dots. */}
        <MotionView pointerEvents="none" className="absolute -left-1.5 h-2 w-5 rounded-full bg-primary" style={travel} />
      </View>
    </View>
  );
}

