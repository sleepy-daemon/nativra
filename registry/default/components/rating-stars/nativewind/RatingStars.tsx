/**
 * Nativra — RatingStars (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios, web
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add rating-stars
 */
import React from "react";
import { View, type ViewProps } from "react-native";
import { Star as StarIcon, StarHalf } from "lucide-react-native";
import { Enter, Pop, Pressable } from "@/components/ui/Pressable";
import { useThemeColors } from "@/hooks/use-theme-colors";

export interface RatingStarsProps extends ViewProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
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
  className = "",
  style,
  ...props
}: RatingStarsProps) {
  const palette = useThemeColors();
  const iconSize = size === "sm" ? 18 : size === "lg" ? 32 : 24;

  return (
    <View
      // Read-only: one image to screen readers. Otherwise each star is a choice.
      accessible={readOnly}
      accessibilityRole={readOnly ? "image" : "radiogroup"}
      accessibilityLabel={`Rating: ${rating} out of ${maxStars} stars`}
      className={`flex-row items-center ${readOnly ? "sp-gap-0.5" : ""} ${className}`.trim()}
      style={style}
      {...props}
    >
      {Array.from({ length: maxStars }).map((_, index) => {
        const starValue = index + 1;
        const isFilled = rating >= starValue;
        const isHalf = !isFilled && rating >= starValue - 0.5;

        const starElement = (
          <Star filled={isFilled} order={index}>
            <StarIcon size={iconSize} color={isFilled ? palette.warning : palette["muted-foreground"]} fill={isFilled ? palette.warning : "none"} />
            {isHalf ? (
              <View className="absolute inset-0">
                <StarHalf size={iconSize} color={palette.warning} fill={palette.warning} />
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
            className="h-11 w-11 shrink items-center justify-center"
          >
            {starElement}
          </Pressable>
        );
      })}
    </View>
  );
}
