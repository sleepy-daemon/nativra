/**
 * Nativra — Metric Card Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add metric-card
 */
import React from "react";
import { } from "react-native";
import { Card } from "./Card";
import { Badge } from "./Badge";
import { Text } from "./Text";
import { Enter, Count } from "@/components/ui/Pressable";

export interface MetricCardProps {
  title?: string;
  value?: string;
  change?: string;
  timeframe?: string;
  positive?: boolean;
  subtitle?: string;
  className?: string;
}

export function MetricCard({
  title = "Monthly Active Users",
  value = "48,290",
  change = "+24.8%",
  timeframe = "vs last month",
  positive = true,
  subtitle = "High organic growth",
  className = "",
}: MetricCardProps) {
  return (
    <Card padding="lg" className={`w-full max-w-sm rounded-card ${className}`.trim()}>
      <Enter order={1} className="flex-row items-center justify-between">
        <Text variant="muted" className="type-xs font-medium uppercase tracking-wider">
          {title}
        </Text>
        <Badge
          variant={positive ? "primary" : "destructive"}
          size="sm"
          label={change}
        />
      </Enter>

      <Enter order={2} className="mt-3">
        <Text accessibilityLabel={value} variant="h1" className="type-3xl weight-heading text-foreground">
          <Count>{value}</Count>
        </Text>
      </Enter>

      <Enter order={3} className="mt-4 flex-row items-center justify-between sp-pt-2 border-t border-border">
        <Text variant="muted" className="type-xs">{timeframe}</Text>
        <Text variant="muted" className="type-xs font-medium">{subtitle}</Text>
      </Enter>
    </Card>
  );
}
