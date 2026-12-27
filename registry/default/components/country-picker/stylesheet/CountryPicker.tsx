/** Nativra — CountryPicker (StyleSheet). Install: npx nativra-cli add country-picker */
import React from "react";
import { FlatList, Modal, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Check, ChevronDown, X } from "lucide-react-native";
import { SearchBar } from "@/components/ui/SearchBar";
import { COUNTRIES, countryByCode, searchCountries, type Country } from "@/components/ui/countries";
import { type ThemeColors, field, scrim, sp, themeStyle, ts, useThemeColors } from "@/hooks/use-theme-colors";
import { useArrive } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface CountryPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (country: Country) => void;
  /** ISO code of the current choice, marked with a check. */
  selected?: string;
  title?: string;
  /** Show "+62" next to each name. */
  showDialCode?: boolean;
  /** Limit the list (e.g. the countries you ship to). Defaults to every country. */
  countries?: readonly Country[];
  /** Text for another language; anything left out stays English. */
  labels?: Partial<CountryPickerLabels>;
}

export interface CountryPickerLabels {
  /** Modal title (the `title` prop wins when set). */
  title: string;
  search: string;
  /** `{query}` is filled in. */
  empty: string;
  close: string;
  /** Read before a dial code: "Indonesia, plus 62". */
  plus: string;
  /** Field placeholder (the `placeholder` prop wins when set). */
  placeholder: string;
  /** Field name read without a `label`. */
  field: string;
  none: string;
}

export const DEFAULT_COUNTRY_PICKER_LABELS: CountryPickerLabels = {
  title: "Select country",
  search: "Search by name or code",
  empty: "No country matches “{query}”",
  close: "Close",
  plus: "plus",
  placeholder: "Select a country",
  field: "Country",
  none: "None selected",
};

/** The searchable country list in a modal sheet, for custom triggers. */
export function CountryPickerModal({
  visible,
  onClose,
  onSelect,
  selected,
  title,
  showDialCode = false,
  countries = COUNTRIES,
  labels: labelOverrides,
}: CountryPickerModalProps) {
  const labels = { ...DEFAULT_COUNTRY_PICKER_LABELS, ...labelOverrides };
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const [query, setQuery] = React.useState("");
  const { mounted, panel, backdrop } = useArrive(visible);
  const results = React.useMemo(() => searchCountries(query, countries), [query, countries]);
  const close = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={close}>
      <View style={styles.bottom} pointerEvents={visible ? "auto" : "none"} accessibilityViewIsModal>
        <MotionView style={[styles.fill, styles.backdrop, backdrop]} />
        <Pressable feedback="none" accessible={false} importantForAccessibility="no" style={styles.fill} onPress={close} />
        <MotionView style={[styles.sheet, panel]}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            {title ?? labels.title}
          </Text>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={labels.close} hitSlop={8}>
            <X size={ts(22)} color={c.foreground} />
          </Pressable>
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder={labels.search} style={styles.search} />
        <FlatList
          data={results}
          keyExtractor={(item) => item.code}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          initialNumToRender={20}
          ListEmptyComponent={<Text style={styles.empty}>{labels.empty.replace("{query}", query)}</Text>}
          renderItem={({ item }) => {
            const active = item.code === selected;
            return (
              <Pressable feedback="sink"
                onPress={() => {
                  onSelect(item);
                  close();
                }}
                accessibilityRole="button"
                accessibilityLabel={showDialCode ? `${item.name}, ${labels.plus} ${item.dial}` : item.name}
                accessibilityState={{ selected: active }} aria-selected={active}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                {showDialCode ? <Text style={styles.dial}>+{item.dial}</Text> : null}
                {active ? <Check size={ts(18)} color={c.primary} /> : null}
              </Pressable>
            );
          }}
        />
        </MotionView>
      </View>
    </Modal>
  );
}

export interface CountryPickerProps {
  label?: string;
  /** ISO code of the selected country, e.g. "ID" */
  value?: string;
  onChange?: (country: Country) => void;
  placeholder?: string;
  showDialCode?: boolean;
  countries?: readonly Country[];
  disabled?: boolean;
  /** Text for another language; anything left out stays English. */
  labels?: Partial<CountryPickerLabels>;
  style?: StyleProp<ViewStyle>;
}

/** A field that opens a searchable country list. */
export function CountryPicker({
  label,
  value,
  onChange,
  placeholder,
  showDialCode = false,
  countries,
  disabled = false,
  labels: labelOverrides,
  style,
}: CountryPickerProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const labels = { ...DEFAULT_COUNTRY_PICKER_LABELS, ...labelOverrides };
  const [open, setOpen] = React.useState(false);
  const selected = countryByCode(value);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label ?? labels.field}
        accessibilityValue={{ text: selected?.name ?? labels.none }}
        accessibilityState={{ disabled, expanded: open }}
        style={({ pressed }) => [styles.trigger, field(c, open), disabled && styles.disabled, pressed && styles.rowPressed]}
      >
        {selected ? <Text style={styles.flag}>{selected.flag}</Text> : null}
        <Text style={[styles.value, !selected && styles.placeholder]} numberOfLines={1}>
          {selected ? (showDialCode ? `${selected.name} (+${selected.dial})` : selected.name) : (placeholder ?? labels.placeholder)}
        </Text>
        <ChevronDown size={ts(18)} color={c["muted-foreground"]} />
      </Pressable>
      <CountryPickerModal
        visible={open}
        onClose={() => setOpen(false)}
        onSelect={(country) => onChange?.(country)}
        selected={selected?.code}
        showDialCode={showDialCode}
        labels={labels}
        {...(countries ? { countries } : {})}
      />
    </View>
  );
}

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    wrap: { width: "100%", gap: sp(6) },
    label: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c.foreground },
    trigger: {
      flexDirection: "row",
      alignItems: "center",
      gap: sp(10),
      minHeight: themeStyle.control.height,
      borderRadius: themeStyle.radius.control,
      paddingHorizontal: sp(14),
    },
    value: { flex: 1, fontSize: ts(16), color: c.foreground },
    placeholder: { color: c["muted-foreground"] },
    disabled: { opacity: 0.5 },
    bottom: { flex: 1, justifyContent: "flex-end" },
    fill: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    backdrop: { backgroundColor: scrim() },
    // Reaches 40 below the screen, so the spring never lifts it off the edge.
    sheet: {
      height: "88%",
      marginBottom: -40,
      paddingBottom: 40,
      paddingTop: sp(20),
      borderTopLeftRadius: themeStyle.radius.surface,
      borderTopRightRadius: themeStyle.radius.surface,
      backgroundColor: c.background,
    },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: sp(16), marginBottom: sp(12) },
    title: { fontSize: ts(18), fontWeight: themeStyle.fontWeight.title, color: c.foreground },
    search: { paddingHorizontal: sp(16), marginBottom: sp(8) },
    row: { flexDirection: "row", alignItems: "center", gap: sp(12), paddingHorizontal: sp(16), minHeight: themeStyle.control.height + 4 },
    rowPressed: { backgroundColor: c.muted },
    flag: { fontSize: ts(22), color: c.foreground },
    name: { flex: 1, fontSize: ts(16), color: c.foreground },
    dial: { fontSize: ts(15), color: c["muted-foreground"], fontVariant: ["tabular-nums"] },
    empty: { padding: sp(24), textAlign: "center", color: c["muted-foreground"], fontSize: ts(15) },
  });
