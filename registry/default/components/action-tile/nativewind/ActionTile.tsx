/** Nativra — ActionTile (NativeWind). Install: npx nativra-cli add action-tile */
import React from "react";
import { Text, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { Zap } from "lucide-react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Pop, Pressable } from "@/components/ui/Pressable";
import { useEnter } from "@/hooks/use-elastic";

export interface ActionTileProps extends Omit<PressableProps, "style" | "children"> {
  /** Place in a row or list: later ones rise in a little after the first. */
  order?: number;
  label: string;
  subtitle?: string;
  /** An icon element, or a function that receives the color that suits the variant. */
  icon?: React.ReactElement | ((color: string) => React.ReactElement);
  variant?: "default" | "primary" | "outline";
  /** tile: a card, two or three in a row. compact: a round button with its label below, four or five in a row. */
  layout?: "tile" | "compact";
  /** Count shown on the icon. */
  badge?: number;
  disabled?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

/** A quick action: an icon with a short label, for the top of a home or wallet screen. */
export function ActionTile({
  order,
  label,
  subtitle,
  icon,
  variant = "default",
  layout = "tile",
  badge,
  disabled = false,
  className = "",
  style,
  ...rest
}: ActionTileProps) {
  const c = useThemeColors();
  const isCompact = layout === "compact";
  const isPrimary = variant === "primary";
  // In a primary tile the whole card is filled, and in a compact one only the circle is.
  const onPrimaryCard = isPrimary && !isCompact;
  const iconColor = isPrimary ? c["primary-foreground"] : c.primary;
  const fill = isPrimary ? "bg-primary" : variant === "outline" ? "border border-input" : "surface";
  const circle = isCompact ? `h-14 w-14 ${fill}` : `h-11 w-11 ${isPrimary ? "bg-primary-foreground/20" : "bg-primary/10"}`;
  const align = isCompact ? "text-center" : "";

  const enter = useEnter(order);
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={[label, subtitle, badge].filter(Boolean).join(", ")}
      style={[enter, disabled && { opacity: 0.5 }, style]}
      className={`flex-1 ${isCompact ? "items-center gap-2" : `justify-between rounded-card sp-p-4 gap-4 min-h-[116px] ${fill}`} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
      {...rest}
    >
      <Pop value onMount className={`items-center justify-center rounded-full ${circle}`}>
        {typeof icon === "function" ? icon(iconColor) : (icon ?? <Zap size={22} color={iconColor} />)}
        {badge ? (
          <Pop value={badge} className="absolute -right-1 -top-1 h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1">
            <Text allowFontScaling={false} className="weight-title text-destructive-foreground" style={{ fontSize: 11 }}>
              {badge > 99 ? "99+" : badge}
            </Text>
          </Pop>
        ) : null}
      </Pop>
      <View className={isCompact ? "w-full" : ""}>
        <Text
          numberOfLines={1}
          className={`${isCompact ? "type-xs" : "type-base"} weight-label ${align} ${onPrimaryCard ? "text-primary-foreground" : "text-foreground"}`}
        >
          {label}
        </Text>
        {subtitle && !isCompact ? (
          <Text numberOfLines={1} className={`type-sm ${onPrimaryCard ? "text-primary-foreground" : "text-muted-foreground"}`}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
