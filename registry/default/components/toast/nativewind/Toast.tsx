/** Nativra — Toast (NativeWind). Install: npx nativra-cli add toast */
import React from "react";
import { Text, View } from "react-native";
import { Check, TriangleAlert, X } from "lucide-react-native";
import { alpha, elevation, useThemeColors } from "@/hooks/use-theme-colors";
import { useArrive } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface ToastProps {
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "warning";
  onDismiss?: () => void;
}

/** Spoken before the title: the dot shows the variant by color alone, which a screen reader can't convey. */
const STATUS_LABEL: Record<NonNullable<ToastProps["variant"]>, string> = {
  default: "",
  success: "Success",
  error: "Error",
  warning: "Warning",
};

/** Each status has its own icon, so it doesn't rely on color alone. */
const ICONS = { success: Check, error: X, warning: TriangleAlert };

export function Toast({
  title,
  description,
  variant = "default",
  onDismiss,
}: ToastProps) {
  const { panel } = useArrive(true, 40);
  const palette = useThemeColors();
  // Status shows as the icon; the surface is the same inverted card for every variant.
  const Icon = variant === "default" ? null : ICONS[variant];
  const token = variant === "error" ? "destructive" : variant === "default" ? "success" : variant;

  return (
    <MotionView
      accessibilityRole="alert"
      className="w-full max-w-sm flex-row items-start justify-between rounded-surface bg-foreground px-[18px] sp-py-3.5"
      style={[elevation("raised"), panel]}
    >
      <View className="flex-row items-start sp-gap-3 flex-1 sp-pr-2" accessible accessibilityLabel={[STATUS_LABEL[variant], title, description].filter(Boolean).join(". ")}>
        {Icon ? (
          <View className="h-[22px] w-[22px] items-center justify-center rounded-full" style={{ backgroundColor: palette[token] }}>
            <Icon size={13} strokeWidth={3} color={palette[`${token}-foreground`]} />
          </View>
        ) : null}
        <View className="flex-1">
          <Text className="type-base weight-title text-background">{title}</Text>
          {description ? (
            <Text className="mt-0.5 type-sm text-background/80">{description}</Text>
          ) : null}
        </View>
      </View>
      {onDismiss ? (
        <Pressable accessibilityRole="button"
          onPress={onDismiss}
          // 26pt circle + 9pt on every side = the 44pt minimum touch target
          hitSlop={9}
          accessibilityLabel="Dismiss toast"
          className="h-[26px] w-[26px] items-center justify-center rounded-full bg-background/10"
        >
          <X size={14} strokeWidth={2.5} color={alpha(palette.background, 0.8)} />
        </Pressable>
      ) : null}
    </MotionView>
  );
}

