/**
 * Nativra — Alert (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add alert --target stylesheet
 */
import React from "react";
import { View, Text, StyleSheet, type ViewProps } from "react-native";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react-native";
import { alpha, type ThemeColors, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { Enter, Pressable } from "@/components/ui/Pressable";

export type AlertVariant = "default" | "info" | "success" | "warning" | "destructive";

export interface AlertProps extends ViewProps {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  variant?: AlertVariant;
  title?: string;
  description?: string;
  /** Status variants show their own icon; pass `null` for none. */
  icon?: React.ReactNode;
  onClose?: () => void;
  children?: React.ReactNode;
}

/** Each status has its own icon, so it doesn't rely on color alone. */
const ICONS = { info: Info, success: CircleCheck, warning: TriangleAlert, destructive: CircleAlert };

const THEMES = (c: ThemeColors): Record<
  AlertVariant,
  { bg: string; title: string; desc: string }
> => ({
  // Status variants: a soft tint of the status color, its title in full color, body text readable.
  default: { bg: c.muted, title: c.foreground, desc: c["muted-foreground"] },
  info: { bg: alpha(c.info, 0.1), title: c.info, desc: alpha(c.foreground, 0.8) },
  success: { bg: alpha(c.success, 0.1), title: c.success, desc: alpha(c.foreground, 0.8) },
  warning: { bg: alpha(c.warning, 0.1), title: c.warning, desc: alpha(c.foreground, 0.8) },
  destructive: { bg: alpha(c.destructive, 0.1), title: c.destructive, desc: alpha(c.foreground, 0.8) },
});

export function Alert({
  order,
  variant = "default",
  title,
  description,
  icon,
  onClose,
  children,
  style,
  ...props
}: AlertProps) {
  const c = useThemeColors();
  const themes = THEMES(c);
  const theme = themes[variant] ?? themes.default;
  const Icon = variant === "default" ? null : ICONS[variant];
  const shown = icon === undefined && Icon ? <Icon size={ts(20)} color={theme.title} /> : icon;

  return (
    <Enter order={order}
      accessibilityRole="alert"
      style={[
        styles.container,
        { backgroundColor: theme.bg },
        style,
      ]}
      {...props}
    >
      {shown ? <Enter order={2}><View style={styles.icon}>{shown}</View></Enter> : null}

      <View style={styles.content}>
        {title && <Text style={[styles.title, { color: theme.title }]}>{title}</Text>}
        {description && <Text style={[styles.description, { color: theme.desc }]}>{description}</Text>}
        {children}
      </View>

      {onClose && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss alert"
          onPress={onClose}
          // 26pt + 9pt on every side = the 44pt minimum touch target
          hitSlop={9}
          style={styles.closeBtn}
        >
          <X size={18} color={c["muted-foreground"]} />
        </Pressable>
      )}
    </Enter>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: themeStyle.radius.card,
    padding: sp(16),
    flexDirection: "row",
    alignItems: "flex-start",
    gap: sp(12),
  },
  icon: {
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: sp(4),
  },
  title: {
    fontSize: ts(14),
    lineHeight: ts(20),
    fontWeight: themeStyle.fontWeight.title,
  },
  description: {
    fontSize: ts(14),
    lineHeight: ts(20),
  },
  closeBtn: {
    padding: 4,
    marginTop: -4,
    marginRight: -4,
  },
});

