/** Nativra — BottomTabBar (StyleSheet). Install: npx nativra-cli add bottom-tab-bar */
import React, { useState } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { type ThemeColors, alpha, themeStyle, ts, elevation, useThemeColors } from "@/hooks/use-theme-colors";
import { useTravel } from "@/hooks/use-elastic";
import { MotionView, Pop, Pressable } from "@/components/ui/Pressable";

export interface BottomTabItem {
  id: string;
  label: string;
  /** An icon element, or a function that receives the tab's color and whether it is active. */
  icon: React.ReactElement | ((color: string, active: boolean) => React.ReactElement);
  /** Unread count, or `true` for a dot without a number. */
  badge?: number | boolean;
}

export interface BottomTabBarProps extends ViewProps {
  /** Three to five tabs. */
  tabs: BottomTabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  /** A rounded bar with a shadow that hovers over the content, instead of one fixed to the edge. */
  floating?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Space around the tabs, and the height of one. The highlight is placed with them. */
const INSET = 6;
const TAB_HEIGHT = 52;

/** The app's main navigation. A soft highlight stretches from tab to tab. */
export function BottomTabBar({
  tabs,
  activeTab,
  onTabChange,
  floating = false,
  style,
  ...rest
}: BottomTabBarProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const [width, setWidth] = useState(0);
  const itemWidth = Math.max(0, width - INSET * 2) / Math.max(1, tabs.length);
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const travel = useTravel(Math.max(0, activeIndex) * itemWidth, itemWidth);

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, floating && styles.floating, style]}
      {...rest}
      // Measured here for the highlight, then passed on.
      onLayout={(e) => {
        setWidth(e.nativeEvent.layout.width);
        rest.onLayout?.(e);
      }}
    >
      {itemWidth > 0 && activeIndex >= 0 ? (
        <MotionView
          pointerEvents="none"
          style={[styles.highlight, { width: itemWidth }, travel]}
        />
      ) : null}
      <View style={styles.row}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const color = isActive ? c.primary : c["muted-foreground"];
          const count = typeof tab.badge === "number" ? tab.badge : 0;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onTabChange(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }} aria-selected={isActive}
              accessibilityLabel={count > 0 ? `${tab.label}, ${count}` : tab.label}
              style={styles.tab}
            >
              <View>
                {/* The icon bounces once when its tab becomes active. */}
                <Pop value={isActive}>{typeof tab.icon === "function" ? tab.icon(color, isActive) : tab.icon}</Pop>
                {tab.badge === true ? (
                  <Pop value onMount style={styles.dot} />
                ) : null}
                {count ? (
                  <Pop value={count} onMount style={styles.badge}>
                    <Text allowFontScaling={false} style={styles.badgeText}>
                      {count > 99 ? "99+" : count}
                    </Text>
                  </Pop>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                // The bar has a fixed height, so very large text settings stop growing here.
                maxFontSizeMultiplier={1.2}
                style={[styles.label, isActive && styles.labelActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  bar: { padding: INSET, backgroundColor: c.background },
  floating: { marginHorizontal: 16, marginBottom: 16, borderRadius: 9999, ...elevation("raised") },
  highlight: { position: "absolute", top: INSET, left: INSET, height: TAB_HEIGHT, borderRadius: 9999, backgroundColor: alpha(c.primary, 0.1) },
  row: { flexDirection: "row" },
  tab: { flex: 1, height: TAB_HEIGHT, alignItems: "center", justifyContent: "center", gap: 2, paddingHorizontal: 4 },
  dot: { position: "absolute", top: -2, right: -4, width: 10, height: 10, borderRadius: 5, backgroundColor: c.destructive },
  badge: {
    position: "absolute",
    top: -6,
    left: 14,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.destructive,
  },
  badgeText: { fontSize: 11, fontWeight: themeStyle.fontWeight.title, color: c["destructive-foreground"] },
  label: { fontSize: ts(12), lineHeight: ts(16), fontWeight: themeStyle.fontWeight.label, color: c["muted-foreground"] },
  labelActive: { fontWeight: themeStyle.fontWeight.title, color: c.primary },
});
