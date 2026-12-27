/**
 * Nativra — Stat Progress Card Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add stat-progress-card
 */
import React from "react";
import { View } from "react-native";
import { Flame } from "lucide-react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Card } from "./Card";
import { Text } from "./Text";
import { Progress } from "./Progress";
import { Enter, Count, MotionView } from "@/components/ui/Pressable";
import { usePulse } from "@/hooks/use-elastic";

export interface StatProgressCardProps {
  goalTitle?: string;
  currentValue?: string;
  targetValue?: string;
  progressPercent?: number;
  unit?: string;
  streakDays?: number;
  className?: string;
}

export function StatProgressCard({
  goalTitle = "Weekly Workout Goal",
  currentValue = "4",
  targetValue = "5 sessions",
  progressPercent = 80,
  unit = "sessions completed",
  streakDays = 14,
  className = "",
}: StatProgressCardProps) {
  const palette = useThemeColors();
  const clamped = Math.min(100, Math.max(0, progressPercent));

  const beat = usePulse();
  return (
    <Card padding="lg" className={`w-full max-w-sm rounded-card ${className}`.trim()}>
      <Enter order={1} className="flex-row items-center justify-between">
        <Text variant="muted" className="type-xs weight-label uppercase tracking-wider">
          {goalTitle}
        </Text>
        <View className="flex-row items-center gap-1 rounded-chip bg-primary/10 sp-px-2 sp-py-0.5">
          <MotionView style={beat}><Flame size={12} color={palette.primary} /></MotionView>
          <Text className="type-2xs weight-label text-primary">{`${streakDays}d Streak`}</Text>
        </View>
      </Enter>

      <Enter order={2} className="mt-4 flex-row items-baseline justify-between">
        <View className="flex-row items-baseline sp-gap-1.5">
          <Text accessibilityLabel={currentValue} variant="h1" className="type-3xl weight-heading text-foreground font-mono">
            <Count>{currentValue}</Count>
          </Text>
          <Text variant="muted" className="type-xs">
            / {targetValue}
          </Text>
        </View>

        <Text className="type-sm weight-title text-primary font-mono">
          {clamped}%
        </Text>
      </Enter>

      {/* Progress Track */}
      <Enter order={3}><Progress value={clamped} className="mt-3" /></Enter>

      <Enter order={4} className="mt-3 flex-row items-center justify-between sp-pt-2 border-t border-border">
        <Text variant="muted" className="type-2xs font-medium">{unit}</Text>
        <Text variant="muted" className="type-2xs weight-title text-success">
          On track for target
        </Text>
      </Enter>
    </Card>
  );
}

