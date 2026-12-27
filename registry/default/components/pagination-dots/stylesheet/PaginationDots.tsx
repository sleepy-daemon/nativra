/** Nativra — PaginationDots (StyleSheet). Install: npx nativra-cli add pagination-dots */
import React from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { type ThemeColors, alpha, useThemeColors } from "@/hooks/use-theme-colors";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface PaginationDotsProps extends ViewProps {
  total: number;
  currentIndex: number;
  onDotPress?: (index: number) => void;
  style?: StyleProp<ViewStyle>;
}

/** An 8 dp dot plus the 8 dp gap after it. */
const STEP = 16;

export function PaginationDots({
  total,
  currentIndex,
  onDotPress,
  style,
  ...rest
}: PaginationDotsProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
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
      style={[styles.container, style]}
      {...rest}
    >
      <View style={styles.row}>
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
              style={styles.dot}
            />
          );
        })}
        {/* The active mark: a longer pill that slides over the dots. */}
        <MotionView pointerEvents="none" style={[styles.active, travel]} />
      </View>
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: STEP - 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: alpha(c["muted-foreground"], 0.4) },
  active: { position: "absolute", left: -6, width: 20, height: 8, borderRadius: 4, backgroundColor: c.primary },
});

