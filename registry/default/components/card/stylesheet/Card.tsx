/** Nativra — Card (StyleSheet). Install: npx nativra-cli add card */
import React from "react";
import { StyleSheet, type ViewProps } from "react-native";
import { elevation, sp, surface, themeStyle, useThemeColors } from "@/hooks/use-theme-colors";
import { Enter } from "@/components/ui/Pressable";

export interface CardProps extends ViewProps {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  /** Lift the card off the page: a solid card with a shadow */
  elevated?: boolean;
  padding?: "sm" | "md" | "lg";
}

const PAD = { sm: sp(12), md: sp(20), lg: sp(24) } as const;

export function Card({ order, elevated = false, padding = "md", style, ...rest }: CardProps) {
  const c = useThemeColors();
  return (
    <Enter order={order}
      style={[
        styles.base,
        // A hairline keeps the card's edge visible in dark mode, where shadows disappear.
        elevated ? { backgroundColor: c.card, borderWidth: themeStyle.borderWidth, borderColor: c.border } : surface(c),
        { padding: PAD[padding] },
        elevated && elevation("raised"),
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: themeStyle.radius.card },
});
