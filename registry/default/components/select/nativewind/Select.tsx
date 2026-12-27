/** Nativra — Select (NativeWind). Install: npx nativra-cli add select */
import React, { useState } from "react";
import { FlatList, Modal, Text, View } from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { useArrive, useTurn } from "@/hooks/use-elastic";
import { MotionView, Pop, Pressable } from "@/components/ui/Pressable";
import { useThemeColors, ts } from "@/hooks/use-theme-colors";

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
  const palette = useThemeColors();
  const [open, setOpen] = useState(false);
  const { mounted, panel, backdrop } = useArrive(open);
  const selectedOption = options.find((o) => o.value === value);

  const turn = useTurn(open);
  return (
    <View className="w-full sp-gap-1.5">
      {label ? (
        <Text className="type-sm weight-label text-foreground">{label}</Text>
      ) : null}

      <Pressable
        accessibilityRole="combobox"
        accessibilityState={{ disabled, expanded: open }}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        accessibilityLabel={label ?? placeholder}
        accessibilityValue={selectedOption ? { text: selectedOption.label } : undefined}
        className={`field min-h-control flex-row items-center justify-between rounded-control sp-px-4 ${
          disabled ? "opacity-50" : ""
        }`}
      >
        <Text
          numberOfLines={1}
          className={`flex-1 sp-pr-2 type-base ${
            selectedOption ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <MotionView style={turn}><ChevronDown size={ts(18)} color={palette["muted-foreground"]} /></MotionView>
      </Pressable>

      <Modal visible={mounted} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end" pointerEvents={open ? "auto" : "none"} accessibilityViewIsModal>
          <MotionView className="absolute inset-0 bg-scrim" style={backdrop} />
          <Pressable feedback="none" accessible={false} importantForAccessibility="no" className="flex-1" onPress={() => setOpen(false)} />
          {/* Reaches 40 below the screen, so the spring never lifts it off the edge. */}
          <MotionView className="-mb-10 max-h-[60%] rounded-t-surface bg-background sp-px-5 sp-pt-5 pb-[60px]" style={panel}>
            <View className="mb-4 flex-row items-center justify-between sp-pb-2 border-b border-border">
              <Text accessibilityRole="header" numberOfLines={1} className="flex-1 sp-pr-3 type-lg weight-title text-foreground">
                {label ?? "Select an option"}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => setOpen(false)} hitSlop={8} className="min-h-[32px] justify-center">
                <Text className="type-base weight-label text-primary">Done</Text>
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
                    className={`flex-row items-center justify-between min-h-control sp-py-3 sp-px-3 rounded-control ${
                      isSelected ? "bg-primary/10" : "active:bg-muted"
                    }`}
                  >
                    <Text
                      className={`flex-1 type-base ${
                        isSelected
                          ? "weight-title text-primary"
                          : "text-foreground"
                      }`}
                    >
                      {item.label}
                    </Text>
                    {isSelected ? (
                      <Pop value onMount><Check size={ts(18)} color={palette.primary} /></Pop>
                    ) : null}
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

