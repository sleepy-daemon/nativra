/**
 * Nativra — Tabs (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add tabs --target stylesheet
 */
import React, { useState } from "react";
import { View, Text, StyleSheet, type ViewProps } from "react-native";
import { type ThemeColors, alpha, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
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
}

export function Tabs({
  value,
  onValueChange,
  items,
  variant = "pill",
  style,
  ...props
}: TabsProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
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
      style={[
        styles.container,
        isPill ? styles.pillContainer : styles.underlineContainer,
        style,
      ]}
      {...props}
    >
      {itemWidth > 0 && activeIndex >= 0 ? (
        <MotionView style={[isPill ? styles.pillThumb : styles.underlineThumb, { left: inset, width: itemWidth }, travel]} />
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
            style={[styles.tab, !isPill && styles.tabUnderline]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                isSelected && styles.tabLabelSelected,
              ]}
            >
              {tab.label}
            </Text>

            {tab.badge !== undefined && (
              <Pop value={tab.badge}
                style={[
                  styles.badge,
                  isSelected ? styles.badgeSelected : styles.badgeDefault,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    isSelected ? styles.badgeTextSelected : styles.badgeTextDefault,
                  ]}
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

const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
  },
  pillContainer: {
    padding: sp(4),
    borderRadius: themeStyle.radius.control,
    backgroundColor: c.muted,
  },
  underlineContainer: {
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: sp(8),
    borderRadius: themeStyle.radius.small,
    gap: sp(6),
  },
  tabUnderline: { minHeight: 44 },
  pillThumb: {
    position: "absolute",
    top: sp(4),
    bottom: sp(4),
    borderRadius: themeStyle.radius.control,
    backgroundColor: c.background,
  },
  underlineThumb: {
    position: "absolute",
    bottom: -1,
    height: 3,
    borderRadius: 2,
    backgroundColor: c.primary,
  },
  tabLabel: {
    flexShrink: 1,
    fontSize: ts(14),
    fontWeight: themeStyle.fontWeight.label,
    color: c["muted-foreground"],
  },
  tabLabelSelected: {
    color: c.foreground,
    fontWeight: themeStyle.fontWeight.title,
  },
  badge: {
    paddingHorizontal: sp(6),
    paddingVertical: sp(1),
    borderRadius: 9999,
  },
  badgeDefault: {
    backgroundColor: c.background,
  },
  badgeSelected: {
    backgroundColor: alpha(c.primary, 0.1),
  },
  badgeText: {
    fontSize: ts(11),
    fontWeight: themeStyle.fontWeight.title,
  },
  badgeTextDefault: {
    color: c["muted-foreground"],
  },
  badgeTextSelected: {
    color: c.primary,
  },
});

