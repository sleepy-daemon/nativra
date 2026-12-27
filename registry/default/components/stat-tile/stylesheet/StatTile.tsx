/** Nativra — StatTile (StyleSheet). Install: npx nativra-cli add stat-tile */
import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { type ThemeColors, alpha, useThemeColors, themeStyle, ts, sp, surface } from "@/hooks/use-theme-colors";
import { Count, Enter } from "@/components/ui/Pressable";

export interface StatTileProps extends ViewProps {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  caption?: string;
  style?: StyleProp<ViewStyle>;
}

export function StatTile({
  order,
  label,
  value,
  delta,
  trend = "up",
  caption,
  style,
  ...rest
}: StatTileProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  return (
    <Enter order={order} accessibilityRole="summary" style={[styles.container, style]} {...rest}>
      <View style={styles.topRow}>
        <Text numberOfLines={1} style={styles.label}>{label}</Text>
        {delta ? (
          <View
            style={[
              styles.badge,
              trend === "up"
                ? styles.badgeUp
                : trend === "down"
                ? styles.badgeDown
                : styles.badgeNeutral,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                trend === "up"
                  ? styles.badgeTextUp
                  : trend === "down"
                  ? styles.badgeTextDown
                  : styles.badgeTextNeutral,
              ]}
            >
              {delta}
            </Text>
          </View>
        ) : null}
      </View>

      <Text accessibilityLabel={value} style={styles.value}><Count>{value}</Count></Text>

      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </Enter>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    borderRadius: themeStyle.radius.card,
    ...surface(c),
    padding: sp(16),
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: sp(8) },
  label: { flexShrink: 1, fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c["muted-foreground"] },
  badge: { borderRadius: 9999, paddingHorizontal: sp(8), paddingVertical: sp(2) },
  badgeUp: { backgroundColor: alpha(c.success, 0.1) },
  badgeDown: { backgroundColor: alpha(c.destructive, 0.1) },
  badgeNeutral: { backgroundColor: c.muted },
  badgeText: { fontSize: ts(12), fontWeight: themeStyle.fontWeight.title },
  badgeTextUp: { color: c.success },
  badgeTextDown: { color: c.destructive },
  badgeTextNeutral: { color: c.foreground },
  value: { marginTop: 6, fontSize: ts(24), fontWeight: themeStyle.fontWeight.heading, color: c.foreground },
  caption: { marginTop: 4, fontSize: ts(12), color: c["muted-foreground"] },
});

