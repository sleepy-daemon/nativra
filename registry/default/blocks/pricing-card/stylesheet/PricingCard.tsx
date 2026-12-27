/**
 * Nativra — Pricing Card Block (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add pricing-card
 */
import React from "react";
import { View, StyleSheet } from "react-native";
import { Check } from "lucide-react-native";
import { Card } from "./Card";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Text } from "./Text";
import { Separator } from "./Separator";
import { themeStyle, useThemeColors, type ThemeColors, ts, sp } from "@/hooks/use-theme-colors";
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
}: PricingCardProps) {
  const palette = useThemeColors();
  const styles = React.useMemo(() => createStyles(palette), [palette]);
  return (
    <Card padding="lg" style={styles.card}>
      <Enter order={1} style={styles.header}>
        <Text variant="h3">{planName}</Text>
        {popular && <Badge variant="primary" size="sm" label="Most Popular" />}
      </Enter>

      <Enter order={2}><Text variant="muted" style={styles.description}>{description}</Text></Enter>

      <Enter order={3} style={styles.priceRow}>
        <Text accessibilityLabel={price} variant="h1" style={styles.price}><Count>{price}</Count></Text>
        <Text variant="muted" style={styles.period}>{period}</Text>
      </Enter>

      <Enter order={4} style={styles.separatorContainer}>
        <Separator />
      </Enter>

      <View style={styles.featuresList}>
        {features.map((feature, idx) => (
          <Enter order={5 + idx} key={idx} style={styles.featureItem}>
            <Check size={16} strokeWidth={3} color={palette.success} />
            <Text variant="p" style={styles.featureText}>{feature}</Text>
          </Enter>
        ))}
      </View>

      <Enter order={8}><Button
        variant="default"
        size="lg"
        style={styles.submitBtn}
        onPress={onSubscribe}
      >
        {buttonText}
      </Button></Enter>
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
  description: {
    fontSize: ts(12),
    marginTop: 4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: sp(4),
    marginTop: 20,
  },
  price: {
    fontSize: ts(28),
    fontWeight: themeStyle.fontWeight.heading,
  },
  period: {
    fontSize: ts(12),
  },
  separatorContainer: {
    marginVertical: 20,
  },
  featuresList: {
    gap: sp(12),
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: sp(10),
  },
  featureText: {
    fontSize: ts(12),
  },
  submitBtn: {
    marginTop: 24,
    width: "100%",
  },
});
