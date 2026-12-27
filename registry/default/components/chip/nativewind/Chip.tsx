/** Nativra — Chip (NativeWind). Install: npx nativra-cli add chip */
import React from "react";
import { Text, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { X } from "lucide-react-native";
import { Pop, Pressable } from "@/components/ui/Pressable";
import { useThemeColors } from "@/hooks/use-theme-colors";

export interface ChipProps extends Omit<PressableProps, "style"> {
  label: string;
  selected?: boolean;
  variant?: "default" | "primary" | "outline";
  size?: "sm" | "md";
  disabled?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  variant = "default",
  size = "md",
  disabled = false,
  onPress,
  onRemove,
  className = "",
  style,
  ...rest
}: ChipProps) {
  const palette = useThemeColors();
  const sizeClasses = size === "sm" ? "h-8 sp-px-3" : "h-9 sp-px-3.5";
  const textSizeClasses = size === "sm" ? "type-xs" : "type-sm";

  const surfaceClasses = selected
    ? "bg-primary"
    : variant === "primary"
    ? "bg-primary/10"
    : variant === "outline"
    ? "bg-transparent border border-input"
    : "bg-muted";

  const textClasses = selected
    ? "text-primary-foreground weight-label"
    : variant === "primary"
    ? "text-primary weight-label"
    : "text-foreground weight-label";

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }} aria-selected={selected}
      accessibilityLabel={label}
      // The remove button sits inside this one, where screen readers can't reach it.
      accessibilityActions={onRemove && !disabled ? [{ name: "remove", label: `Remove ${label}` }] : undefined}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "remove") onRemove?.();
      }}
      // Up to the 44pt minimum touch target
      hitSlop={size === "sm" ? { top: 6, bottom: 6 } : { top: 4, bottom: 4 }}
      style={style}
      className={`flex-row items-center rounded-chip ${sizeClasses} ${surfaceClasses} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
      {...rest}
    >
      <Pop value={selected}><Text className={`${textSizeClasses} ${textClasses}`}>{label}</Text></Pop>
      {onRemove ? (
        <Pressable
          onPress={disabled ? undefined : onRemove}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label}`}
          className={`ml-1.5 h-5 w-5 items-center justify-center rounded-chip ${selected ? "bg-primary-foreground/20" : "bg-foreground/10"}`}
        >
          <X size={12} strokeWidth={2.5} color={selected ? palette["primary-foreground"] : palette.foreground} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

