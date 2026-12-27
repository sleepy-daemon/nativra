/** Nativra — BottomTabBar (NativeWind). Install: npx nativra-cli add bottom-tab-bar */
import React, { useState } from "react";
import { Text, View, type ViewProps } from "react-native";
import { elevation, useThemeColors } from "@/hooks/use-theme-colors";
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
  className?: string;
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
  className = "",
  style,
  ...rest
}: BottomTabBarProps) {
  const c = useThemeColors();
  const [width, setWidth] = useState(0);
  const itemWidth = Math.max(0, width - INSET * 2) / Math.max(1, tabs.length);
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const travel = useTravel(Math.max(0, activeIndex) * itemWidth, itemWidth);

  return (
    <View
      accessibilityRole="tablist"
      className={`bg-background ${floating ? "mx-4 mb-4 rounded-full" : ""} ${className}`}
      style={[{ padding: INSET }, floating && elevation("raised"), style]}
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
          className="absolute rounded-full bg-primary/10"
          style={[{ top: INSET, left: INSET, width: itemWidth, height: TAB_HEIGHT }, travel]}
        />
      ) : null}
      <View className="flex-row">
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
              className="flex-1 items-center justify-center gap-0.5 px-1"
              style={{ height: TAB_HEIGHT }}
            >
              <View>
                {/* The icon bounces once when its tab becomes active. */}
                <Pop value={isActive}>{typeof tab.icon === "function" ? tab.icon(color, isActive) : tab.icon}</Pop>
                {tab.badge === true ? (
                  <Pop value onMount className="absolute -right-1 -top-0.5 h-2.5 w-2.5 rounded-full bg-destructive" />
                ) : null}
                {count ? (
                  <Pop value={count} onMount className="absolute left-3.5 -top-1.5 h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1">
                    <Text allowFontScaling={false} className="weight-title text-destructive-foreground" style={{ fontSize: 11 }}>
                      {count > 99 ? "99+" : count}
                    </Text>
                  </Pop>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                // The bar has a fixed height, so very large text settings stop growing here.
                maxFontSizeMultiplier={1.2}
                className={`type-xs ${isActive ? "weight-title text-primary" : "weight-label text-muted-foreground"}`}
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
