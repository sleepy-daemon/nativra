/** Nativra — Select (StyleSheet). Install: npx nativra-cli add select */
import React, { useState } from "react";
import { FlatList, Modal, StyleSheet, Text, View } from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { type ThemeColors, alpha, field, scrim, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { useArrive, useTurn } from "@/hooks/use-elastic";
import { MotionView, Pop, Pressable } from "@/components/ui/Pressable";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

export function Select({
  label,
  placeholder = "Select an option...",
  options,
  value,
  onValueChange,
  disabled = false,
}: SelectProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const [open, setOpen] = useState(false);
  const { mounted, panel, backdrop } = useArrive(open);
  const fg = c.foreground;
  const selectedOption = options.find((o) => o.value === value);

  const turn = useTurn(open);
  return (
    <View style={styles.wrap}>
      {label ? <Text style={[styles.label, { color: fg }]}>{label}</Text> : null}

      <Pressable
        accessibilityRole="combobox"
        accessibilityState={{ disabled, expanded: open }}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        accessibilityLabel={label ?? placeholder}
        accessibilityValue={selectedOption ? { text: selectedOption.label } : undefined}
        style={[
          styles.trigger,
          field(c, open),
          disabled && styles.disabled,
        ]}
      >
        <Text numberOfLines={1} style={[styles.triggerText, { color: selectedOption ? fg : c["muted-foreground"] }]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <MotionView style={turn}><ChevronDown size={ts(18)} color={c["muted-foreground"]} /></MotionView>
      </Pressable>

      <Modal visible={mounted} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <View style={styles.bottom} pointerEvents={open ? "auto" : "none"} accessibilityViewIsModal>
          <MotionView style={[styles.backdrop, backdrop]} />
          <Pressable feedback="none" accessible={false} importantForAccessibility="no" style={styles.flex1} onPress={() => setOpen(false)} />
          <MotionView style={[styles.sheet, { backgroundColor: c.background }, panel]}>
            <View style={styles.sheetHeader}>
              <Text accessibilityRole="header" numberOfLines={1} style={[styles.sheetTitle, { color: fg }]}>
                {label ?? "Select an option"}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => setOpen(false)} hitSlop={8} style={styles.done}>
                <Text style={styles.doneBtn}>Done</Text>
              </Pressable>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => {
                const isSelected = item.value === value;
                return (
                  <Pressable feedback="sink" accessibilityRole="button" accessibilityState={{ selected: isSelected }} aria-selected={isSelected}
                    onPress={() => {
                      onValueChange(item.value);
                      setOpen(false);
                    }}
                    style={[
                      styles.row,
                      isSelected && { backgroundColor: alpha(c.primary, 0.08) },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rowText,
                        { color: isSelected ? c.primary : fg, fontWeight: isSelected ? themeStyle.fontWeight.title : "400" },
                      ]}
                    >
                      {item.label}
                    </Text>
                    {isSelected ? <Pop value onMount><Check size={ts(18)} color={c.primary} /></Pop> : null}
                  </Pressable>
                );
              }}
            />
          </MotionView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  wrap: { width: "100%", gap: sp(6) },
  label: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label },
  trigger: { minHeight: themeStyle.control.height, borderRadius: themeStyle.radius.control, paddingHorizontal: sp(14), flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  triggerText: { flex: 1, paddingRight: sp(8), fontSize: ts(16) },
  disabled: { opacity: 0.5 },
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: scrim() },
  bottom: { flex: 1, justifyContent: "flex-end" },
  flex1: { flex: 1 },
  // Reaches 40 below the screen, so the spring never lifts it off the edge.
  sheet: { marginBottom: -40, maxHeight: "60%", borderTopLeftRadius: themeStyle.radius.surface, borderTopRightRadius: themeStyle.radius.surface, padding: sp(20), paddingBottom: sp(20) + 40 },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: sp(14), borderBottomWidth: 1, borderBottomColor: c.border, marginBottom: 8 },
  sheetTitle: { flex: 1, paddingRight: sp(12), fontSize: ts(18), fontWeight: themeStyle.fontWeight.title },
  done: { minHeight: 32, justifyContent: "center" },
  doneBtn: { fontSize: ts(16), fontWeight: themeStyle.fontWeight.label, color: c.primary },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: themeStyle.control.height, paddingVertical: sp(12), paddingHorizontal: sp(12), borderRadius: themeStyle.radius.control },
  rowText: { flex: 1, fontSize: ts(16) },
});

