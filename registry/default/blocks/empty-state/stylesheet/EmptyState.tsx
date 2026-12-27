/**
 * Nativra — Empty State Block (React Native StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add empty-state
 */
import React from "react";
import { StyleSheet, type ViewStyle } from "react-native";
import { Inbox } from "lucide-react-native";
import { alpha, useThemeColors, sp } from "@/hooks/use-theme-colors";
import { Card } from "./Card";
import { Text } from "./Text";
import { Button } from "./Button";
import { Enter } from "@/components/ui/Pressable";

export interface EmptyStateProps {
  /** An icon element, or a function that receives its color. */
  icon?: React.ReactElement | ((color: string) => React.ReactElement);
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function EmptyState({
  icon,
  title = "No items found",
  description = "You don't have any items yet. Create your first one to get started.",
  actionLabel = "Create item",
  onAction,
  style,
}: EmptyStateProps) {
  const palette = useThemeColors();

  return (
    <Card padding="lg" style={[styles.card, style]}>
      <Enter order={1} style={[styles.iconCircle, { backgroundColor: alpha(palette.primary, 0.1) }]}>
        {typeof icon === "function" ? icon(palette.primary) : (icon ?? <Inbox size={28} color={palette.primary} />)}
      </Enter>
      <Enter order={2}><Text variant="h3" style={styles.title}>
        {title}
      </Text></Enter>
      <Enter order={3}><Text variant="muted" style={styles.description}>
        {description}
      </Text></Enter>
      {actionLabel && onAction && (
        <Enter order={4}><Button variant="default" size="md" onPress={onAction}>
          {actionLabel}
        </Button></Enter>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    justifyContent: "center",
    padding: sp(32),
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    textAlign: "center",
    maxWidth: 260,
    marginBottom: 24,
  },
});

