/** Nativra — Dialog (NativeWind). Install: npx nativra-cli add dialog */
import React from "react";
import { Modal, Text, View } from "react-native";
import { elevation } from "@/hooks/use-theme-colors";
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
      <View className="flex-1 items-center justify-center sp-px-6" pointerEvents={open ? "auto" : "none"} accessibilityViewIsModal>
        <MotionView className="absolute inset-0 bg-scrim" style={backdrop} />
        <Pressable feedback="none" accessible={false} importantForAccessibility="no" className="absolute inset-0" onPress={handleCancel} />
        <MotionView className="bg-popover w-full max-w-sm rounded-surface sp-p-6 z-10" style={[elevation("overlay"), panel]}>
          <Text accessibilityRole="header" className="type-lg weight-title text-foreground">{title}</Text>
          {description ? (
            <Text className="mt-2 type-base text-muted-foreground">
              {description}
            </Text>
          ) : null}

          {children ? <View className="mt-4">{children}</View> : null}

          <View className="mt-6 flex-row flex-wrap justify-end sp-gap-3">
            <Pressable accessibilityRole="button"
              onPress={handleCancel}
              className="min-h-control sp-px-5 rounded-control bg-muted items-center justify-center"
            >
              <Text className="type-sm weight-label text-foreground">
                {cancelText}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button"
              onPress={handleConfirm}
              className={`min-h-control sp-px-5 rounded-control items-center justify-center ${
                destructive ? "bg-destructive" : "bg-primary"
              }`}
            >
              <Text
                className={`type-sm weight-label ${
                  destructive ? "text-destructive-foreground" : "text-primary-foreground"
                }`}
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

