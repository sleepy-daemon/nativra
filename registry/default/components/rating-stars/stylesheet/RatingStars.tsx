/**
 * Nativra — RatingStars (StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios, web
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add rating-stars
 */
import React from "react";
import { View, StyleSheet, type ViewProps } from "react-native";
import { Star as StarIcon, StarHalf } from "lucide-react-native";
import { useThemeColors, sp } from "@/hooks/use-theme-colors";
import { Enter, Pop, Pressable } from "@/components/ui/Pressable";

export interface RatingStarsProps extends ViewProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  onRatingChange?: (rating: number) => void;
}

/** Bounces once when the star fills. */
function Star({ filled, order, children }: { filled: boolean; order: number; children: React.ReactNode }) {
  return (
    <Enter order={order}>
      <Pop value={filled}>{children}</Pop>
    </Enter>
  );
}

export function RatingStars({
  rating,
  maxStars = 5,
  size = "md",
  readOnly = false,
  onRatingChange,
  style,
  ...props
}: RatingStarsProps) {
  const c = useThemeColors();
  const iconSize = size === "sm" ? 18 : size === "lg" ? 32 : 24;

  return (
    <View
      // Read-only: one image to screen readers. Otherwise each star is a choice.
      accessible={readOnly}
      accessibilityRole={readOnly ? "image" : "radiogroup"}
      accessibilityLabel={`Rating: ${rating} out of ${maxStars} stars`}
      style={[styles.container, readOnly && styles.readOnly, style]}
      {...props}
    >
      {Array.from({ length: maxStars }).map((_, index) => {
        const starValue = index + 1;
        const isFilled = rating >= starValue;
        const isHalf = !isFilled && rating >= starValue - 0.5;

        const starElement = (
          <Star filled={isFilled} order={index}>
            <StarIcon size={iconSize} color={isFilled ? c.warning : c["muted-foreground"]} fill={isFilled ? c.warning : "none"} />
            {isHalf ? (
              <View style={styles.half}>
                <StarHalf size={iconSize} color={c.warning} fill={c.warning} />
              </View>
            ) : null}
          </Star>
        );

        if (readOnly) {
          return (
            <View key={starValue} accessibilityElementsHidden={true} importantForAccessibility="no">
              {starElement}
            </View>
          );
        }

        return (
          <Pressable
            key={starValue}
            accessibilityRole="radio"
            accessibilityLabel={`Rate ${starValue} of ${maxStars} stars`}
            accessibilityState={{ checked: rating === starValue }} aria-checked={rating === starValue}
            onPress={() => onRatingChange?.(starValue)}
            style={styles.starButton}
          >
            {starElement}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  readOnly: { gap: sp(2) },
  // 44pt touch targets that shrink when a long scale has to fit.
  starButton: { width: 44, height: 44, flexShrink: 1, alignItems: "center", justifyContent: "center" },
  half: { position: "absolute", top: 0, left: 0 },
});
