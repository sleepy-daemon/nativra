import * as React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { themeStyle, useThemeColors, alpha, type ThemeColors, ts, sp, surface } from "@/hooks/use-theme-colors";
import { Enter, Pressable } from "@/components/ui/Pressable";
import { Switch } from "@/components/ui/Switch";

export interface SettingsFlowProps {
  userName?: string;
  userEmail?: string;
  onLogout?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SettingsFlow({
  userName = "Sophia Martinez",
  userEmail = "sophia@nativra.dev",
  onLogout,
  style,
}: SettingsFlowProps) {
  const palette = useThemeColors();
  const styles = React.useMemo(() => createStyles(palette), [palette]);
  const [pushEnabled, setPushEnabled] = React.useState(true);
  const [biometrics, setBiometrics] = React.useState(true);
  const [haptics, setHaptics] = React.useState(true);
  const [offlineSync, setOfflineSync] = React.useState(false);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      style={[styles.container, style]}
    >
      {/* User Profile Card Header */}
      <Enter order={0} style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>SM</Text>
        </View>

        <View style={styles.profileMeta}>
          <View style={styles.nameRow}>
            <Text style={styles.nameText}>{userName}</Text>
            <View style={styles.proBadge}>
              <Text style={styles.proBadgeText}>PRO</Text>
            </View>
          </View>
          <Text style={styles.emailText}>{userEmail}</Text>
        </View>
      </Enter>

      {/* Preferences Section */}
      <Enter order={1} style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowMeta}>
              <Text style={styles.rowTitle}>Push Notifications</Text>
              <Text style={styles.rowDesc}>Receive activity pings and release alerts</Text>
            </View>
            <Switch value={pushEnabled} onValueChange={setPushEnabled} />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowMeta}>
              <Text style={styles.rowTitle}>Biometric Login</Text>
              <Text style={styles.rowDesc}>Face ID / Fingerprint fast unlock</Text>
            </View>
            <Switch value={biometrics} onValueChange={setBiometrics} />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowMeta}>
              <Text style={styles.rowTitle}>Platform Haptics</Text>
              <Text style={styles.rowDesc}>Tactile feedback on button presses</Text>
            </View>
            <Switch value={haptics} onValueChange={setHaptics} />
          </View>
        </View>
      </Enter>

      {/* Storage & Sync Section */}
      <Enter order={2} style={styles.section}>
        <Text style={styles.sectionTitle}>Storage & Sync</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowMeta}>
              <Text style={styles.rowTitle}>Offline Local-First Cache</Text>
              <Text style={styles.rowDesc}>Cache full registry items locally</Text>
            </View>
            <Switch value={offlineSync} onValueChange={setOfflineSync} />
          </View>
        </View>
      </Enter>

      {/* Danger Zone Sign Out */}
      <Enter order={3}><Pressable accessibilityRole="button"
        onPress={onLogout}
        style={[styles.logoutBtn]}
      >
        <Text style={styles.logoutBtnText}>Sign Out of Account</Text>
      </Pressable></Enter>
    </ScrollView>
  );
}

const createStyles = (palette: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: sp(20),
    paddingBottom: sp(48),
    gap: sp(24),
  },
  profileCard: {
    ...surface(palette),
    flexDirection: "row",
    alignItems: "center",
    gap: sp(16),
    borderRadius: themeStyle.radius.card,
    padding: sp(20),
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: themeStyle.radius.card,
    backgroundColor: palette.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: palette["primary-foreground"],
    fontSize: ts(18),
    fontWeight: themeStyle.fontWeight.heading,
  },
  profileMeta: {
    flex: 1,
    gap: sp(4),
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: sp(8),
  },
  nameText: {
    fontSize: ts(16),
    fontWeight: themeStyle.fontWeight.title,
    color: palette.foreground,
  },
  proBadge: {
    borderRadius: 9999,
    backgroundColor: alpha(palette.success, 0.15),
    paddingHorizontal: sp(8),
    paddingVertical: sp(2),
  },
  proBadgeText: {
    fontSize: ts(10),
    fontWeight: themeStyle.fontWeight.heading,
    color: palette.success,
    fontFamily: "monospace",
  },
  emailText: {
    fontSize: ts(12),
    color: palette["muted-foreground"],
  },
  section: {
    gap: sp(8),
  },
  sectionTitle: {
    paddingHorizontal: sp(4),
    fontSize: ts(11),
    fontWeight: themeStyle.fontWeight.title,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: palette["muted-foreground"],
  },
  card: {
    ...surface(palette),
    borderRadius: themeStyle.radius.card,
    paddingHorizontal: sp(16),
    paddingVertical: sp(8),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: sp(12),
  },
  rowMeta: {
    flex: 1,
    gap: sp(2),
    paddingRight: sp(12),
  },
  rowTitle: {
    fontSize: ts(14),
    fontWeight: themeStyle.fontWeight.label,
    color: palette.foreground,
  },
  rowDesc: {
    fontSize: ts(12),
    color: palette["muted-foreground"],
  },
  divider: {
    height: 1,
    backgroundColor: palette.muted,
  },
  logoutBtn: {
    width: "100%",
    borderRadius: themeStyle.radius.card,
    backgroundColor: alpha(palette.destructive, 0.1),
    paddingVertical: sp(14),
    alignItems: "center",
    justifyContent: "center",
  },
  logoutBtnText: {
    fontSize: ts(13),
    fontWeight: themeStyle.fontWeight.title,
    color: palette.destructive,
  },
});

