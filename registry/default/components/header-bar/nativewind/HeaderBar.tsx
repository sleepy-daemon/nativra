/** Nativra — HeaderBar (NativeWind). Install: npx nativra-cli add header-bar */
import React from "react";
import { I18nManager, Text, View, type LayoutChangeEvent, type ViewProps } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { elevation, useThemeColors } from "@/hooks/use-theme-colors";
import { Enter, Pop, Pressable } from "@/components/ui/Pressable";

/** An icon button at the end of the bar. */
export interface HeaderAction {
  /** Read by screen readers; the button itself shows only the icon. */
  label: string;
  /** An icon node, or a function that receives the theme's color for it. */
  icon: React.ReactNode | ((color: string) => React.ReactNode);
  onPress: () => void;
  /** Unread count shown on the icon. */
  badge?: number;
}

export interface HeaderBarProps extends ViewProps {
  title: string;
  subtitle?: string;
  /** Shows the round back button. */
  onBack?: () => void;
  /** Read by screen readers for the back button. */
  backLabel?: string;
  /** Before the title when there is no back button, e.g. an Avatar. */
  leading?: React.ReactNode;
  /** Icon buttons after the title. Two fit comfortably on a phone. */
  actions?: HeaderAction[];
  /** A text button after the title, e.g. "Save". */
  rightLabel?: string;
  onRightPress?: () => void;
  rightDisabled?: boolean;
  /** Title in large type under the buttons, for the top screen of a tab. */
  large?: boolean;
  /** Lifts the bar with a shadow. Turn it on while content is scrolled under it. */
  elevated?: boolean;
  className?: string;
}

/** The top bar of a screen: round back button, centered title, and icon or text actions. */
export function HeaderBar({
  title,
  subtitle,
  onBack,
  backLabel = "Go back",
  leading,
  actions = [],
  rightLabel,
  onRightPress,
  rightDisabled = false,
  large = false,
  elevated = false,
  className = "",
  style,
  ...rest
}: HeaderBarProps) {
  const c = useThemeColors();
  // Both sides take the wider one's width, so the title sits in the middle of the screen.
  const [sides, setSides] = React.useState({ left: 0, right: 0 });
  const side = { minWidth: large ? 0 : Math.max(sides.left, sides.right) };
  const measure = (key: "left" | "right") => (e: LayoutChangeEvent) => {
    const width = Math.ceil(e.nativeEvent.layout.width);
    setSides((prev) => (prev[key] === width ? prev : { ...prev, [key]: width }));
  };
  const hasRow = !large || Boolean(onBack || leading || rightLabel || actions.length);

  return (
    <View
      className={`bg-background sp-px-3 sp-py-2 ${elevated ? "z-10" : ""} ${className}`}
      style={[elevated && elevation("raised"), style]}
      {...rest}
    >
      {hasRow ? (
        <View className="min-h-[44px] flex-row items-center justify-between sp-gap-2">
          <View style={side}>
            <View onLayout={measure("left")} className="self-start">
              {onBack ? (
                <Pressable
                  onPress={onBack}
                  hitSlop={2}
                  accessibilityRole="button"
                  accessibilityLabel={backLabel}
                  className="surface h-10 w-10 items-center justify-center rounded-full"
                >
                  <ChevronLeft size={22} color={c.foreground} style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined} />
                </Pressable>
              ) : (
                leading
              )}
            </View>
          </View>

          {large ? null : (
            <Enter key={title} from={8} className="flex-1 items-center">
              <Text accessibilityRole="header" numberOfLines={1} className="type-lg weight-title text-foreground">
                {title}
              </Text>
              {subtitle ? (
                <Text numberOfLines={1} className="type-sm text-muted-foreground">
                  {subtitle}
                </Text>
              ) : null}
            </Enter>
          )}

          <View style={side}>
            <View onLayout={measure("right")} className="flex-row items-center self-end sp-gap-2">
              {actions.map((action) => (
                <Pressable
                  key={action.label}
                  onPress={action.onPress}
                  hitSlop={2}
                  accessibilityRole="button"
                  accessibilityLabel={action.badge ? `${action.label}, ${action.badge}` : action.label}
                  className="surface h-10 w-10 items-center justify-center rounded-full"
                >
                  {typeof action.icon === "function" ? action.icon(c.foreground) : action.icon}
                  {action.badge ? (
                    <Pop value={action.badge} onMount className="absolute -right-1 -top-1 h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1">
                      <Text allowFontScaling={false} className="weight-title text-destructive-foreground" style={{ fontSize: 11 }}>
                        {action.badge > 99 ? "99+" : action.badge}
                      </Text>
                    </Pop>
                  ) : null}
                </Pressable>
              ))}
              {rightLabel ? (
                <Pressable
                  onPress={onRightPress}
                  disabled={rightDisabled}
                  hitSlop={2}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: rightDisabled }}
                  className={`min-h-[40px] items-center justify-center rounded-button bg-primary sp-px-4 ${rightDisabled ? "opacity-50" : ""}`}
                >
                  <Text numberOfLines={1} className="type-sm weight-label text-primary-foreground">
                    {rightLabel}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      ) : null}

      {large ? (
        <Enter key={title} from={8} className="sp-px-1 sp-pt-2 sp-pb-1">
          <Text accessibilityRole="header" numberOfLines={2} className="type-3xl weight-heading text-foreground">
            {title}
          </Text>
          {subtitle ? <Text className="mt-0.5 type-base text-muted-foreground">{subtitle}</Text> : null}
        </Enter>
      ) : null}
    </View>
  );
}
