/** Nativra — RadioGroup (StyleSheet). Install: npx nativra-cli add radio-group */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { type ThemeColors, surface, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { usePop } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface RadioOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

const dotStyle = { width: 10, height: 10, borderRadius: 5 } as const;

/** The selected option's dot: bounces in when the choice moves here. */
function RadioDot({ selected, color }: { selected: boolean; color: string }) {
  const pop = usePop(selected);
  return selected ? <MotionView style={[dotStyle, { backgroundColor: color }, pop]} /> : null;
}

export function RadioGroup({
  options,
  value,
  onValueChange,
  disabled = false,
}: RadioGroupProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);

  return (
    <View accessibilityRole="radiogroup" style={styles.group}>
      {options.map((opt) => {
        const isSelected = opt.value === value;
        const isDisabled = disabled || opt.disabled;

        return (
          <Pressable feedback="sink"
            key={opt.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled: isDisabled }} aria-checked={isSelected}
            onPress={() => !isDisabled && onValueChange(opt.value)}
            disabled={isDisabled}
            style={[
              styles.item,
              {
                ...surface(c),
                borderColor: isSelected ? c.primary : "transparent",
              },
              isDisabled && styles.disabled,
            ]}
          >
            <View
              style={[
                styles.circle,
                { borderColor: isSelected ? c.primary : c["muted-foreground"] },
              ]}
            >
              <RadioDot selected={isSelected} color={c.primary} />
            </View>

            <View style={styles.textWrap}>
              <Text style={[styles.label, { color: c.foreground }]}>
                {opt.label}
              </Text>
              {opt.description ? (
                <Text style={[styles.description, { color: c["muted-foreground"] }]}>
                  {opt.description}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  group: { width: "100%", gap: sp(12) },
  item: { flexDirection: "row", alignItems: "flex-start", gap: sp(12), borderRadius: themeStyle.radius.control, borderWidth: 1.5, padding: sp(14) },
  disabled: { opacity: 0.5 },
  circle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center", marginTop: 2 },
  textWrap: { flex: 1 },
  label: { fontSize: ts(16), lineHeight: ts(24), fontWeight: themeStyle.fontWeight.label },
  description: { fontSize: ts(14), marginTop: 2, lineHeight: ts(20) },
});

