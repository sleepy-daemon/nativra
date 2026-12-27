/**
 * Nativra — Settings List Block (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add settings-list
 */
import React from "react";
import { I18nManager, View, StyleSheet } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { Card } from "./Card";
import { Text } from "./Text";
import { Switch } from "./Switch";
import { Badge } from "./Badge";
import { Separator } from "./Separator";
import { themeStyle, ts, sp, useThemeColors } from "@/hooks/use-theme-colors";
import { Enter, Pressable } from "@/components/ui/Pressable";

const noop = () => {};

export interface SettingsListProps {
  title?: string;
  notifications?: boolean;
  onNotificationsChange?: (val: boolean) => void;
  darkMode?: boolean;
  onDarkModeChange?: (val: boolean) => void;
  biometrics?: boolean;
  onBiometricsChange?: (val: boolean) => void;
  onAccountPress?: () => void;
}

export function SettingsList({
  title = "Preferences",
  notifications = true,
  onNotificationsChange,
  darkMode = false,
  onDarkModeChange,
  biometrics = true,
  onBiometricsChange,
  onAccountPress,
}: SettingsListProps) {
  const palette = useThemeColors();
  return (
    <Card padding="md" style={styles.card}>
      <Enter order={1} style={styles.header}>
        <Text variant="h3">{title}</Text>
        <Text variant="muted" style={styles.headerSub}>Manage your mobile app experience</Text>
      </Enter>

      <Enter order={2} style={styles.separatorContainer}>
        <Separator />
      </Enter>

      {/* Row 1: Notifications */}
      <Enter order={3} style={styles.row}>
        <View style={styles.rowInfo}>
          <Text variant="p" style={styles.rowTitle}>Push Notifications</Text>
          <Text variant="muted" style={styles.rowDesc}>Receive updates and mentions</Text>
        </View>
        <Switch value={notifications} onValueChange={onNotificationsChange ?? noop} />
      </Enter>

      <Enter order={4}><Separator /></Enter>

      {/* Row 2: Dark Mode */}
      <Enter order={5} style={styles.row}>
        <View style={styles.rowInfo}>
          <Text variant="p" style={styles.rowTitle}>Dark Theme</Text>
          <Text variant="muted" style={styles.rowDesc}>Switch to midnight dark palette</Text>
        </View>
        <Switch value={darkMode} onValueChange={onDarkModeChange ?? noop} />
      </Enter>

      <Enter order={6}><Separator /></Enter>

      {/* Row 3: Biometrics */}
      <Enter order={7} style={styles.row}>
        <View style={styles.rowInfo}>
          <View style={styles.badgeRow}>
            <Text variant="p" style={styles.rowTitle}>Face ID / Biometrics</Text>
            <Badge variant="primary" size="sm" label="Secure" />
          </View>
          <Text variant="muted" style={styles.rowDesc}>Require authentication on launch</Text>
        </View>
        <Switch value={biometrics} onValueChange={onBiometricsChange ?? noop} />
      </Enter>

      <Enter order={8}><Separator /></Enter>

      {/* Row 4: Account Security */}
      <Enter order={9}><Pressable feedback="sink" accessibilityRole="button" onPress={onAccountPress} style={styles.navRow}>
        <View>
          <Text variant="p" style={styles.rowTitle}>Account & Security</Text>
          <Text variant="muted" style={styles.rowDesc}>Password, 2FA, session tokens</Text>
        </View>
        <ChevronRight size={18} color={palette["muted-foreground"]} style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined} />
      </Pressable></Enter>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: themeStyle.radius.card,
  },
  header: {
    paddingHorizontal: sp(4),
    marginBottom: 8,
  },
  headerSub: {
    fontSize: ts(12),
    marginTop: 2,
  },
  separatorContainer: {
    marginVertical: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: sp(12),
    paddingHorizontal: sp(4),
  },
  rowInfo: {
    flex: 1,
    paddingRight: sp(12),
  },
  rowTitle: {
    fontSize: ts(14),
    fontWeight: "500",
  },
  rowDesc: {
    fontSize: ts(12),
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: sp(6),
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: sp(12),
    paddingHorizontal: sp(4),
  },
});
