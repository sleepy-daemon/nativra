/**
 * Nativra — Metric Card Block (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add metric-card
 */
import React from "react";
import { StyleSheet } from "react-native";
import { Card } from "./Card";
import { Badge } from "./Badge";
import { Text } from "./Text";
import { themeStyle, useThemeColors, type ThemeColors, ts, sp } from "@/hooks/use-theme-colors";
import { Enter, Count } from "@/components/ui/Pressable";

export interface MetricCardProps {
  title?: string;
  value?: string;
  change?: string;
  timeframe?: string;
  positive?: boolean;
  subtitle?: string;
}

export function MetricCard({
  title = "Monthly Active Users",
  value = "48,290",
  change = "+24.8%",
  timeframe = "vs last month",
  positive = true,
  subtitle = "High organic growth",
}: MetricCardProps) {
  const palette = useThemeColors();
  const styles = React.useMemo(() => createStyles(palette), [palette]);
  return (
    <Card padding="lg" style={styles.card}>
      <Enter order={1} style={styles.header}>
        <Text variant="muted" style={styles.title}>
          {title}
        </Text>
        <Badge
          variant={positive ? "primary" : "destructive"}
          size="sm"
          label={change}
        />
      </Enter>

      <Enter order={2} style={styles.valueContainer}>
        <Text accessibilityLabel={value} variant="h1" style={styles.value}>
          <Count>{value}</Count>
        </Text>
      </Enter>

      <Enter order={3} style={styles.footer}>
        <Text variant="muted" style={styles.timeframe}>{timeframe}</Text>
        <Text variant="muted" style={styles.subtitle}>{subtitle}</Text>
      </Enter>
    </Card>
  );
}

const createStyles = (palette: ThemeColors) => StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: themeStyle.radius.card,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: ts(11),
    fontWeight: themeStyle.fontWeight.label,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  valueContainer: {
    marginTop: 12,
  },
  value: {
    fontSize: ts(32),
    fontWeight: themeStyle.fontWeight.heading,
  },
  footer: {
    marginTop: 16,
    paddingTop: sp(8),
    borderTopWidth: 1,
    borderTopColor: palette.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeframe: {
    fontSize: ts(11),
  },
  subtitle: {
    fontSize: ts(11),
    fontWeight: "500",
  },
});
