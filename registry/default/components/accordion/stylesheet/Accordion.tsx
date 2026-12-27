/** Nativra — Accordion (StyleSheet). Install: npx nativra-cli add accordion */
import React, { useState } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { type ThemeColors, surface, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { useArrive, useTurn } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

export interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

/** Turns half way round with a small bounce. */
function Chevron({ open, children }: { open: boolean; children: React.ReactNode }) {
  return <MotionView style={useTurn(open)}>{children}</MotionView>;
}

/** The answer drops in from just under its question. */
function Body({ style, children }: { style: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const { panel } = useArrive(true, -10);
  return <MotionView style={[style, panel]}>{children}</MotionView>;
}

export function Accordion({ items, allowMultiple = false }: AccordionProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const fg = c.foreground;
  const border = c.border;

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <View
      style={[
        styles.container,
        surface(c),
      ]}
    >
      {items.map((item, index) => {
        const isOpen = openIds.has(item.id);
        const isNotLast = index < items.length - 1;

        return (
          <View key={item.id} style={[styles.itemWrap, isNotLast && { borderBottomWidth: 1, borderBottomColor: border }]}>
            <Pressable feedback="sink"
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => toggle(item.id)}
              style={styles.header}
            >
              <Text style={[styles.title, { color: fg }]}>{item.title}</Text>
              <Chevron open={isOpen}>
                <ChevronDown size={ts(18)} color={c["muted-foreground"]} />
              </Chevron>
            </Pressable>
            {isOpen ? (
              <Body style={styles.body}>
                <Text style={[styles.content, { color: c["muted-foreground"] }]}>
                  {item.content}
                </Text>
              </Body>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: { width: "100%", borderRadius: themeStyle.radius.card, overflow: "hidden" },
  itemWrap: { width: "100%" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: sp(20), paddingVertical: sp(16) },
  title: { fontSize: ts(16), fontWeight: themeStyle.fontWeight.label, flex: 1, paddingRight: sp(12) },
  body: { paddingHorizontal: sp(20), paddingBottom: sp(16), paddingTop: sp(4) },
  content: { fontSize: ts(14), lineHeight: ts(20) },
});

