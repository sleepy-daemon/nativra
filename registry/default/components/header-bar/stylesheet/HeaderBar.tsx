/** Nativra — HeaderBar (StyleSheet). Install: npx nativra-cli add header-bar */
import React from "react";
import { I18nManager, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { type ThemeColors, elevation, surface, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { Enter, Pop, Pressable } from "@/components/ui/Pressable";

/** An icon button at the end of the bar. */
export interface HeaderAction {
  /** Read by screen readers; the button itself shows only the icon. */
  label: string;
  /** An icon node, or a function that receives the theme's color for it. */
  icon: React.ReactNode | ((color: string) => React.ReactNode);
  onPress: () => void;
  /** Unread count shown on the icon. */
  badge?: number;
}

export interface HeaderBarProps extends ViewProps {
  title: string;
  subtitle?: string;
  /** Shows the round back button. */
  onBack?: () => void;
  /** Read by screen readers for the back button. */
  backLabel?: string;
  /** Before the title when there is no back button, e.g. an Avatar. */
  leading?: React.ReactNode;
  /** Icon buttons after the title. Two fit comfortably on a phone. */
  actions?: HeaderAction[];
  /** A text button after the title, e.g. "Save". */
  rightLabel?: string;
  onRightPress?: () => void;
  rightDisabled?: boolean;
  /** Title in large type under the buttons, for the top screen of a tab. */
  large?: boolean;
  /** Lifts the bar with a shadow. Turn it on while content is scrolled under it. */
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** The top bar of a screen: round back button, centered title, and icon or text actions. */
export function HeaderBar({
  title,
  subtitle,
  onBack,
  backLabel = "Go back",
  leading,
  actions = [],
  rightLabel,
  onRightPress,
  rightDisabled = false,
  large = false,
  elevated = false,
  style,
  ...rest
}: HeaderBarProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  // Both sides take the wider one's width, so the title sits in the middle of the screen.
  const [sides, setSides] = React.useState({ left: 0, right: 0 });
  const side = { minWidth: large ? 0 : Math.max(sides.left, sides.right) };
  const measure = (key: "left" | "right") => (e: LayoutChangeEvent) => {
    const width = Math.ceil(e.nativeEvent.layout.width);
    setSides((prev) => (prev[key] === width ? prev : { ...prev, [key]: width }));
  };
  const hasRow = !large || Boolean(onBack || leading || rightLabel || actions.length);

  return (
    <View
      style={[styles.container, elevated && styles.elevated, style]}
      {...rest}
    >
      {hasRow ? (
        <View style={styles.row}>
          <View style={side}>
            <View onLayout={measure("left")} style={styles.sideLeft}>
              {onBack ? (
                <Pressable
                  onPress={onBack}
                  hitSlop={2}
                  accessibilityRole="button"
                  accessibilityLabel={backLabel}
                  style={styles.circle}
                >
                  <ChevronLeft size={22} color={c.foreground} style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined} />
                </Pressable>
              ) : (
                leading
              )}
            </View>
          </View>

          {large ? null : (
            <Enter key={title} from={8} style={styles.center}>
              <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
                {title}
              </Text>
              {subtitle ? (
                <Text numberOfLines={1} style={styles.subtitle}>
                  {subtitle}
                </Text>
              ) : null}
            </Enter>
          )}

          <View style={side}>
            <View onLayout={measure("right")} style={styles.sideRight}>
              {actions.map((action) => (
                <Pressable
                  key={action.label}
                  onPress={action.onPress}
                  hitSlop={2}
                  accessibilityRole="button"
                  accessibilityLabel={action.badge ? `${action.label}, ${action.badge}` : action.label}
                  style={styles.circle}
                >
                  {typeof action.icon === "function" ? action.icon(c.foreground) : action.icon}
                  {action.badge ? (
                    <Pop value={action.badge} onMount style={styles.badge}>
                      <Text allowFontScaling={false} style={styles.badgeText}>
                        {action.badge > 99 ? "99+" : action.badge}
                      </Text>
                    </Pop>
                  ) : null}
                </Pressable>
              ))}
              {rightLabel ? (
                <Pressable
                  onPress={onRightPress}
                  disabled={rightDisabled}
                  hitSlop={2}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: rightDisabled }}
                  style={[styles.rightBtn, rightDisabled && styles.disabled]}
                >
                  <Text numberOfLines={1} style={styles.rightText}>
                    {rightLabel}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      ) : null}

      {large ? (
        <Enter key={title} from={8} style={styles.largeBlock}>
          <Text accessibilityRole="header" numberOfLines={2} style={styles.largeTitle}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.largeSubtitle}>{subtitle}</Text> : null}
        </Enter>
      ) : null}
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: { backgroundColor: c.background, paddingHorizontal: sp(12), paddingVertical: sp(8) },
  elevated: { zIndex: 10, ...elevation("raised") },
  row: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: sp(8) },
  sideLeft: { alignSelf: "flex-start" },
  sideRight: { flexDirection: "row", alignItems: "center", alignSelf: "flex-end", gap: sp(8) },
  circle: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", ...surface(c) },
  center: { flex: 1, alignItems: "center" },
  title: { fontSize: ts(18), fontWeight: themeStyle.fontWeight.title, color: c.foreground },
  subtitle: { fontSize: ts(13), color: c["muted-foreground"] },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.destructive,
  },
  badgeText: { fontSize: 11, fontWeight: themeStyle.fontWeight.title, color: c["destructive-foreground"] },
  rightBtn: { minHeight: 40, paddingHorizontal: sp(16), alignItems: "center", justifyContent: "center", borderRadius: themeStyle.radius.button, backgroundColor: c.primary },
  rightText: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c["primary-foreground"] },
  disabled: { opacity: 0.5 },
  largeBlock: { paddingHorizontal: sp(4), paddingTop: sp(8), paddingBottom: sp(4) },
  largeTitle: { fontSize: ts(30), fontWeight: themeStyle.fontWeight.heading, letterSpacing: themeStyle.headingLetterSpacing, color: c.foreground },
  largeSubtitle: { fontSize: ts(16), marginTop: 2, color: c["muted-foreground"] },
});
