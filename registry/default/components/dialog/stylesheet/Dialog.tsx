/** Nativra — Dialog (StyleSheet). Install: npx nativra-cli add dialog */
import React from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { useThemeColors, themeStyle, elevation, scrim, ts, sp } from "@/hooks/use-theme-colors";
import { useArrive } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  destructive?: boolean;
  children?: React.ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  destructive = false,
  children,
}: DialogProps) {
  const c = useThemeColors();
  const { mounted, panel, backdrop } = useArrive(open);

  const handleCancel = () => {
    onCancel?.();
    onOpenChange(false);
  };

  const handleConfirm = () => {
    onConfirm?.();
    onOpenChange(false);
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={handleCancel}
    >
      {/* Taps are ignored while it leaves, so Confirm can't fire twice. */}
      <View style={styles.center} pointerEvents={open ? "auto" : "none"} accessibilityViewIsModal>
        <MotionView style={[styles.backdrop, backdrop]} />
        <Pressable feedback="none" accessible={false} importantForAccessibility="no" style={styles.dismissOverlay} onPress={handleCancel} />
        <MotionView style={[styles.card, { backgroundColor: c.popover }, elevation("overlay"), panel]}>
          <Text accessibilityRole="header" style={[styles.title, { color: c.foreground }]}>{title}</Text>
          {description ? (
            <Text style={[styles.description, { color: c["muted-foreground"] }]}>
              {description}
            </Text>
          ) : null}

          {children ? <View style={styles.content}>{children}</View> : null}

          <View style={styles.actions}>
            <Pressable accessibilityRole="button"
              onPress={handleCancel}
              style={[styles.cancelBtn, { backgroundColor: c.muted }]}
            >
              <Text style={[styles.cancelText, { color: c.foreground }]}>
                {cancelText}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button"
              onPress={handleConfirm}
              style={[
                styles.confirmBtn,
                { backgroundColor: destructive ? c.destructive : c.primary },
              ]}
            >
              <Text
                style={[
                  styles.confirmText,
                  { color: destructive ? c["destructive-foreground"] : c["primary-foreground"] },
                ]}
              >
                {confirmText}
              </Text>
            </Pressable>
          </View>
        </MotionView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: scrim() },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: sp(24) },
  // Spelled out: RN 0.88 types dropped StyleSheet.absoluteFillObject.
  dismissOverlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  card: { width: "100%", maxWidth: 360, borderRadius: themeStyle.radius.surface, padding: sp(24), zIndex: 10 },
  title: { fontSize: ts(18), fontWeight: themeStyle.fontWeight.title },
  description: { fontSize: ts(16), marginTop: 8, lineHeight: ts(24) },
  content: { marginTop: 16 },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: sp(12), marginTop: 24 },
  cancelBtn: { minHeight: themeStyle.control.height, paddingHorizontal: sp(20), borderRadius: themeStyle.radius.control, alignItems: "center", justifyContent: "center" },
  cancelText: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label },
  confirmBtn: { minHeight: themeStyle.control.height, paddingHorizontal: sp(20), borderRadius: themeStyle.radius.control, alignItems: "center", justifyContent: "center" },
  confirmText: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label },
});

