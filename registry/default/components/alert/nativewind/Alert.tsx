/**
 * Nativra — Alert (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add alert
 */
import React from "react";
import { View, Text, type ViewProps } from "react-native";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react-native";
import { Enter, Pressable } from "@/components/ui/Pressable";
import { useThemeColors, ts } from "@/hooks/use-theme-colors";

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
  className?: string;
}

/** Each status has its own icon, so it doesn't rely on color alone. */
const ICONS = { info: Info, success: CircleCheck, warning: TriangleAlert, destructive: CircleAlert };

const CONTAINER_VARIANTS: Record<AlertVariant, string> = {
  default: "bg-muted",
  info: "bg-info/10",
  success: "bg-success/10",
  warning: "bg-warning/10",
  destructive: "bg-destructive/10",
};

const TITLE_VARIANTS: Record<AlertVariant, string> = {
  default: "text-foreground",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

const DESC_VARIANTS: Record<AlertVariant, string> = {
  default: "text-muted-foreground",
  info: "text-foreground/80",
  success: "text-foreground/80",
  warning: "text-foreground/80",
  destructive: "text-foreground/80",
};

export function Alert({
  order,
  variant = "default",
  title,
  description,
  icon,
  onClose,
  children,
  className = "",
  ...props
}: AlertProps) {
  const palette = useThemeColors();
  const Icon = variant === "default" ? null : ICONS[variant];
  const shown = icon === undefined && Icon ? <Icon size={ts(20)} color={palette[variant as Exclude<AlertVariant, "default">]} /> : icon;
  return (
    <Enter order={order}
      accessibilityRole="alert"
      className={`w-full rounded-card sp-p-4 flex-row items-start sp-gap-3 ${CONTAINER_VARIANTS[variant]} ${className}`.trim()}
      {...props}
    >
      {shown ? <Enter order={2}><View className="shrink-0">{shown}</View></Enter> : null}

      <View className="flex-1 sp-gap-1">
        {title && (
          <Text className={`type-sm weight-title ${TITLE_VARIANTS[variant]}`}>
            {title}
          </Text>
        )}
        {description && (
          <Text className={`type-sm ${DESC_VARIANTS[variant]}`}>
            {description}
          </Text>
        )}
        {children}
      </View>

      {onClose && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss alert"
          onPress={onClose}
          // 26pt + 9pt on every side = the 44pt minimum touch target
          hitSlop={9}
          className="p-1 -mr-1 -mt-1 rounded-control"
        >
          <X size={18} color={palette["muted-foreground"]} />
        </Pressable>
      )}
    </Enter>
  );
}

