/**
 * Nativra — Pricing Card Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add pricing-card
 */
import React from "react";
import { View } from "react-native";
import { Check } from "lucide-react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Card } from "./Card";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Text } from "./Text";
import { Separator } from "./Separator";
import { Enter, Count } from "@/components/ui/Pressable";

export interface PricingCardProps {
  planName?: string;
  price?: string;
  period?: string;
  description?: string;
  popular?: boolean;
  features?: string[];
  buttonText?: string;
  onSubscribe?: () => void;
  className?: string;
}

export function PricingCard({
  planName = "Pro Mobile",
  price = "$19",
  period = "/ month, billed yearly",
  description = "Complete mobile UI infrastructure for production Expo & React Native apps.",
  popular = true,
  features = [
    "12 foundation mobile components",
    "Dual NativeWind v4 & StyleSheet",
    "Source-first ownership, 0 runtime bloat",
    "Interactive component canvas previews",
  ],
  buttonText = "Start 14-Day Free Trial",
  onSubscribe,
  className = "",
}: PricingCardProps) {
  const palette = useThemeColors();
  return (
    <Card padding="lg" className={`w-full max-w-sm rounded-card ${className}`.trim()}>
      <Enter order={1} className="flex-row items-center justify-between">
        <Text variant="h3">{planName}</Text>
        {popular && <Badge variant="primary" size="sm" label="Most Popular" />}
      </Enter>

      <Enter order={2}><Text variant="muted" className="mt-1 type-xs">{description}</Text></Enter>

      <Enter order={3} className="mt-5 flex-row items-baseline sp-gap-1">
        <Text accessibilityLabel={price} variant="h1" className="type-3xl weight-heading"><Count>{price}</Count></Text>
        <Text variant="muted" className="type-xs">{period}</Text>
      </Enter>

      <Enter order={4} className="my-5">
        <Separator />
      </Enter>

      <View className="sp-gap-3">
        {features.map((feature, idx) => (
          <Enter order={5 + idx} key={idx} className="flex-row items-center sp-gap-2.5">
            <Check size={16} strokeWidth={3} color={palette.success} />
            <Text variant="p" className="type-xs text-foreground">{feature}</Text>
          </Enter>
        ))}
      </View>

      <Enter order={8}><Button
        variant="default"
        size="lg"
        className="mt-6 w-full"
        onPress={onSubscribe}
      >
        {buttonText}
      </Button></Enter>
    </Card>
  );
}
