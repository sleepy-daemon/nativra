import * as React from "react";
import { ActivityIndicator, type PressableProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Pop, Pressable } from "@/components/ui/Pressable";

const iconButtonVariants = cva(
  "items-center justify-center rounded-button disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-foreground text-background",
        primary: "bg-primary text-primary-foreground",
        secondary: "bg-muted text-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-input bg-transparent text-foreground",
        ghost: "bg-transparent text-foreground",
      },
      size: {
        sm: "h-9 w-9 rounded-button",
        md: "h-11 w-11 rounded-button",
        lg: "h-[52px] w-[52px] rounded-button",
      },
      rounded: {
        default: "rounded-button",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      rounded: "default",
    },
  }
);

export interface IconButtonProps
  extends Omit<PressableProps, "children">,
    VariantProps<typeof iconButtonVariants> {
  accessibilityLabel: string;
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function IconButton({
  variant,
  size,
  rounded,
  loading = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  children,
  className,
  onPress,
  ...props
}: IconButtonProps) {
  const palette = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      className={cn(iconButtonVariants({ variant, size, rounded }), className)}
      hitSlop={size === "sm" ? 4 : 0}
      {...props}
    >
      {loading ? (
        <Pop value onMount><ActivityIndicator
          size="small"
          color={variant === "outline" || variant === "ghost" ? palette["muted-foreground"] : palette["primary-foreground"]}
        /></Pop>
      ) : (
        children
      )}
    </Pressable>
  );
}

