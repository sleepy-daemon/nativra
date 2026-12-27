/**
 * Nativra — Avatar (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add avatar
 */
import React, { useState } from "react";
import { View, Text, Image, type ViewProps } from "react-native";
import { MotionView } from "@/components/ui/Pressable";
import { useEnter } from "@/hooks/use-elastic";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps extends ViewProps {
  src?: string;
  fallback: string;
  size?: AvatarSize;
  className?: string;
  accessibilityLabel?: string;
}

const SIZE_CONTAINER: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
  xl: "h-20 w-20",
};

const SIZE_TEXT: Record<AvatarSize, string> = {
  sm: "type-xs",
  md: "type-sm",
  lg: "type-lg",
  xl: "type-2xl",
};

export function Avatar({
  src,
  fallback,
  size = "md",
  className = "",
  style,
  accessibilityLabel,
  ...props
}: AvatarProps) {
  // Remembers which image failed, so a new `src` gets its own try.
  const [failedSrc, setFailedSrc] = useState<string>();
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const fadeIn = useEnter(0, { ready: src !== undefined && src === loadedSrc, from: 0 });

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? fallback}
      className={`rounded-full overflow-hidden bg-muted items-center justify-center ${SIZE_CONTAINER[size]} ${className}`.trim()}
      style={style}
      {...props}
    >
      {src && src !== failedSrc ? (
        <MotionView className="h-full w-full" style={fadeIn}>
          <Image
            source={{ uri: src }}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className="h-full w-full"
          />
        </MotionView>
      ) : (
        <Text
          allowFontScaling={false}
          className={`weight-label text-foreground ${SIZE_TEXT[size]}`}
        >
          {fallback.slice(0, 2).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

