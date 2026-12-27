/** Nativra — Chip (StyleSheet). Install: npx nativra-cli add chip */
import React from "react";
import { StyleSheet, Text, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { X } from "lucide-react-native";
import { type ThemeColors, alpha, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { Pop, Pressable } from "@/components/ui/Pressable";

export interface ChipProps extends Omit<PressableProps, "style"> {
  label: string;
  selected?: boolean;
  variant?: "default" | "primary" | "outline";
  size?: "sm" | "md";
  disabled?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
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
  style,
  ...rest
}: ChipProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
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
      style={[
        styles.base,
        size === "sm" ? styles.sizeSm : styles.sizeMd,
        variant === "outline" ? styles.outline : variant === "primary" ? styles.primary : styles.default,
        selected && styles.selected,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      <Pop value={selected}><Text
        style={[
          size === "sm" ? styles.textSm : styles.textMd,
          variant === "primary" ? styles.textPrimary : styles.textDefault,
          selected && styles.textSelected,
        ]}
      >
        {label}
      </Text></Pop>
      {onRemove ? (
        <Pressable
          onPress={disabled ? undefined : onRemove}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label}`}
          style={[styles.removeBtn, selected && styles.removeSelected]}
        >
          <X size={12} strokeWidth={2.5} color={selected ? c["primary-foreground"] : c.foreground} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: themeStyle.radius.chip,
  },
  sizeSm: { height: 32, paddingHorizontal: sp(12) },
  sizeMd: { height: 36, paddingHorizontal: sp(14) },
  default: { backgroundColor: c.muted },
  primary: { backgroundColor: alpha(c.primary, 0.1) },
  outline: { backgroundColor: "transparent", borderWidth: themeStyle.borderWidth, borderColor: c.input },
  selected: { backgroundColor: c.primary, borderColor: c.primary },
  disabled: { opacity: 0.5 },
  textSm: { fontSize: ts(12), fontWeight: themeStyle.fontWeight.label },
  textMd: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label },
  textDefault: { color: c.foreground },
  textPrimary: { color: c.primary },
  textSelected: { color: c["primary-foreground"], fontWeight: themeStyle.fontWeight.label },
  removeBtn: {
    marginLeft: 6,
    width: 20,
    height: 20,
    borderRadius: themeStyle.radius.chip,
    backgroundColor: alpha(c.foreground, 0.1),
    alignItems: "center",
    justifyContent: "center",
  },
  removeSelected: { backgroundColor: alpha(c["primary-foreground"], 0.2) },
});

