/**
 * Nativra — Empty State Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add empty-state
 */
import React from "react";
import { } from "react-native";
import { Inbox } from "lucide-react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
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
  className?: string;
}

export function EmptyState({
  icon,
  title = "No items found",
  description = "You don't have any items yet. Create your first one to get started.",
  actionLabel = "Create item",
  onAction,
  className = "",
}: EmptyStateProps) {
  const palette = useThemeColors();
  return (
    <Card padding="lg" className={`items-center justify-center text-center sp-p-8 ${className}`.trim()}>
      <Enter order={1} className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        {typeof icon === "function" ? icon(palette.primary) : (icon ?? <Inbox size={28} color={palette.primary} />)}
      </Enter>
      <Enter order={2}><Text variant="h3" className="mb-2 text-center">
        {title}
      </Text></Enter>
      <Enter order={3}><Text variant="muted" className="mb-6 text-center max-w-xs">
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

