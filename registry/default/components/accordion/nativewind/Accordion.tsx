/** Nativra — Accordion (NativeWind). Install: npx nativra-cli add accordion */
import React, { useState } from "react";
import { Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { useArrive, useTurn } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";
import { useThemeColors, ts } from "@/hooks/use-theme-colors";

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
function Body({ className, children }: { className: string; children: React.ReactNode }) {
  const { panel } = useArrive(true, -10);
  return <MotionView className={className} style={panel}>{children}</MotionView>;
}

export function Accordion({ items, allowMultiple = false }: AccordionProps) {
  const palette = useThemeColors();
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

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
    <View className="surface w-full rounded-card overflow-hidden">
      {items.map((item, index) => {
        const isOpen = openIds.has(item.id);
        return (
          <View key={item.id} className={index < items.length - 1 ? "w-full border-b border-border" : "w-full"}>
            <Pressable feedback="sink"
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => toggle(item.id)}
              className="flex-row items-center justify-between sp-px-5 sp-py-4 active:bg-primary/10"
            >
              <Text className="type-base weight-label text-foreground flex-1 sp-pr-3">
                {item.title}
              </Text>
              <Chevron open={isOpen}>
                <ChevronDown size={ts(18)} color={palette["muted-foreground"]} />
              </Chevron>
            </Pressable>
            {isOpen ? (
              <Body className="sp-px-5 sp-pb-4 sp-pt-1">
                <Text className="type-sm text-muted-foreground leading-relaxed">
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

