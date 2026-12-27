/** Nativra — StatTile (NativeWind). Install: npx nativra-cli add stat-tile */
import React from "react";
import { Text, View, type ViewProps } from "react-native";
import { Count, Enter } from "@/components/ui/Pressable";

export interface StatTileProps extends ViewProps {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  caption?: string;
  className?: string;
}

export function StatTile({
  order,
  label,
  value,
  delta,
  trend = "up",
  caption,
  className = "",
  style,
  ...rest
}: StatTileProps) {
  const badgeClasses =
    trend === "up"
      ? "bg-success/10 text-success"
      : trend === "down"
      ? "bg-destructive/10 text-destructive"
      : "bg-muted text-foreground";

  return (
    <Enter order={order}
      accessibilityRole="summary"
      style={style}
      className={`surface rounded-card sp-p-4 ${className}`}
      {...rest}
    >
      <View className="flex-row items-center justify-between sp-gap-2">
        <Text numberOfLines={1} className="shrink type-sm weight-label text-muted-foreground">
          {label}
        </Text>
        {delta ? (
          <View className={`rounded-full sp-px-2 sp-py-0.5 ${badgeClasses}`}>
            <Text className={`type-xs weight-title ${badgeClasses}`}>
              {delta}
            </Text>
          </View>
        ) : null}
      </View>

      <Text accessibilityLabel={value} className="mt-1.5 type-2xl weight-heading tracking-tight text-foreground">
        <Count>{value}</Count>
      </Text>

      {caption ? (
        <Text className="mt-1 type-xs text-muted-foreground">
          {caption}
        </Text>
      ) : null}
    </Enter>
  );
}

