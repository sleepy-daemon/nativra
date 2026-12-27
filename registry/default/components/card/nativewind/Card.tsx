/** Nativra — Card (NativeWind). Install: npx nativra-cli add card */
import React from "react";
import { type ViewProps } from "react-native";
import { elevation } from "@/hooks/use-theme-colors";
import { Enter } from "@/components/ui/Pressable";

export interface CardProps extends ViewProps {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  /** Lift the card off the page: a solid card with a shadow */
  elevated?: boolean;
  padding?: "sm" | "md" | "lg";
}

const PAD = { sm: "sp-p-3", md: "sp-p-5", lg: "sp-p-6" } as const;

export function Card({ order, elevated = false, padding = "md", className, style, ...rest }: CardProps & { className?: string }) {
  // A hairline keeps an elevated card's edge visible in dark mode, where shadows disappear.
  const look = elevated ? "surface" : "surface";
  return (
    <Enter order={order}
      className={`rounded-card ${look} ${PAD[padding]} ${className ?? ""}`}
      style={[elevated && elevation("raised"), style]}
      {...rest}
    />
  );
}
