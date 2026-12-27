/** Nativra — ActionTile (StyleSheet). Install: npx nativra-cli add action-tile */
import React from "react";
import { StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { Zap } from "lucide-react-native";
import { type ThemeColors, alpha, surface, themeStyle, sp, ts, useThemeColors } from "@/hooks/use-theme-colors";
import { Pop, Pressable } from "@/components/ui/Pressable";
import { useEnter } from "@/hooks/use-elastic";

export interface ActionTileProps extends Omit<PressableProps, "style" | "children"> {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  label: string;
  subtitle?: string;
  /** An icon element, or a function that receives the color that suits the variant. */
  icon?: React.ReactElement | ((color: string) => React.ReactElement);
  variant?: "default" | "primary" | "outline";
  /** tile: a card, two or three in a row. compact: a round button with its label below, four or five in a row. */
  layout?: "tile" | "compact";
  /** Count shown on the icon. */
  badge?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A quick action: an icon with a short label, for the top of a home or wallet screen. */
export function ActionTile({
  order,
  label,
  subtitle,
  icon,
  variant = "default",
  layout = "tile",
  badge,
  disabled = false,
  style,
  ...rest
}: ActionTileProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const isCompact = layout === "compact";
  const isPrimary = variant === "primary";
  // In a primary tile the whole card is filled, and in a compact one only the circle is.
  const onPrimaryCard = isPrimary && !isCompact;
  const iconColor = isPrimary ? c["primary-foreground"] : c.primary;
  const fill = isPrimary ? styles.primary : variant === "outline" ? styles.outline : styles.default;

  const enter = useEnter(order);
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={[label, subtitle, badge].filter(Boolean).join(", ")}
      style={[enter, styles.base, isCompact ? styles.compact : [styles.tile, fill], disabled && styles.disabled, style]}
      {...rest}
    >
      <Pop value onMount style={[styles.circle, isCompact ? [styles.circleCompact, fill] : isPrimary && styles.circlePrimary]}>
        {typeof icon === "function" ? icon(iconColor) : (icon ?? <Zap size={22} color={iconColor} />)}
        {badge ? (
          <Pop value={badge} style={styles.badge}>
            <Text allowFontScaling={false} style={styles.badgeText}>
              {badge > 99 ? "99+" : badge}
            </Text>
          </Pop>
        ) : null}
      </Pop>
      <View style={isCompact && styles.textCompact}>
        <Text
          numberOfLines={1}
          style={[styles.label, isCompact && styles.labelCompact, onPrimaryCard && styles.onPrimary]}
        >
          {label}
        </Text>
        {subtitle && !isCompact ? (
          <Text numberOfLines={1} style={[styles.subtitle, onPrimaryCard && styles.onPrimary]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  base: { flex: 1 },
  tile: { minHeight: 116, justifyContent: "space-between", gap: 16, padding: sp(16), borderRadius: themeStyle.radius.card },
  compact: { alignItems: "center", gap: 8 },
  default: { ...surface(c) },
  primary: { backgroundColor: c.primary },
  outline: { borderWidth: 1, borderColor: c.input },
  disabled: { opacity: 0.5 },
  circle: { width: 44, height: 44, borderRadius: 28, alignItems: "center", justifyContent: "center", backgroundColor: alpha(c.primary, 0.1) },
  circleCompact: { width: 56, height: 56, backgroundColor: "transparent" },
  circlePrimary: { backgroundColor: alpha(c["primary-foreground"], 0.2) },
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
  textCompact: { width: "100%" },
  label: { fontSize: ts(16), lineHeight: ts(24), fontWeight: themeStyle.fontWeight.label, color: c.foreground },
  labelCompact: { fontSize: ts(12), lineHeight: ts(16), textAlign: "center" },
  subtitle: { fontSize: ts(14), lineHeight: ts(20), color: c["muted-foreground"] },
  onPrimary: { color: c["primary-foreground"] },
});
