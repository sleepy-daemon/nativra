/**
 * Nativra — Settings List Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add settings-list
 */
import React from "react";
import { I18nManager, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Card } from "./Card";
import { Text } from "./Text";
import { Switch } from "./Switch";
import { Badge } from "./Badge";
import { Separator } from "./Separator";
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
  className?: string;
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
  className = "",
}: SettingsListProps) {
  const palette = useThemeColors();
  return (
    <Card padding="md" className={`w-full max-w-sm rounded-card ${className}`.trim()}>
      <Enter order={1} className="mb-2 sp-px-1">
        <Text variant="h3">{title}</Text>
        <Text variant="muted" className="type-xs">Manage your mobile app experience</Text>
      </Enter>

      <Enter order={2} className="my-2">
        <Separator />
      </Enter>

      {/* Row 1: Notifications */}
      <Enter order={3} className="flex-row items-center justify-between sp-py-3 sp-px-1">
        <View className="flex-1 sp-pr-3">
          <Text variant="p" className="font-medium type-sm">Push Notifications</Text>
          <Text variant="muted" className="type-xs">Receive updates and mentions</Text>
        </View>
        <Switch value={notifications} onValueChange={onNotificationsChange ?? noop} />
      </Enter>

      <Enter order={4}><Separator /></Enter>

      {/* Row 2: Dark Mode */}
      <Enter order={5} className="flex-row items-center justify-between sp-py-3 sp-px-1">
        <View className="flex-1 sp-pr-3">
          <Text variant="p" className="font-medium type-sm">Dark Theme</Text>
          <Text variant="muted" className="type-xs">Switch to midnight dark palette</Text>
        </View>
        <Switch value={darkMode} onValueChange={onDarkModeChange ?? noop} />
      </Enter>

      <Enter order={6}><Separator /></Enter>

      {/* Row 3: Biometrics */}
      <Enter order={7} className="flex-row items-center justify-between sp-py-3 sp-px-1">
        <View className="flex-1 sp-pr-3">
          <View className="flex-row items-center sp-gap-1.5">
            <Text variant="p" className="font-medium type-sm">Face ID / Biometrics</Text>
            <Badge variant="primary" size="sm" label="Secure" />
          </View>
          <Text variant="muted" className="type-xs">Require authentication on launch</Text>
        </View>
        <Switch value={biometrics} onValueChange={onBiometricsChange ?? noop} />
      </Enter>

      <Enter order={8}><Separator /></Enter>

      {/* Row 4: Account Security navigation */}
      <Enter order={9}><Pressable feedback="sink" accessibilityRole="button"
        onPress={onAccountPress}
        className="flex-row items-center justify-between sp-py-3 sp-px-1"
      >
        <View>
          <Text variant="p" className="font-medium type-sm">Account & Security</Text>
          <Text variant="muted" className="type-xs">Password, 2FA, session tokens</Text>
        </View>
        <ChevronRight size={18} color={palette["muted-foreground"]} style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined} />
      </Pressable></Enter>
    </Card>
  );
}
