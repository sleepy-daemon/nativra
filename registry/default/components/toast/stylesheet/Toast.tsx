/** Nativra — Toast (StyleSheet). Install: npx nativra-cli add toast */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Check, TriangleAlert, X } from "lucide-react-native";
import { type ThemeColors, useThemeColors, themeStyle, alpha, elevation, ts, sp } from "@/hooks/use-theme-colors";
import { useArrive } from "@/hooks/use-elastic";
import { MotionView, Pressable } from "@/components/ui/Pressable";

export interface ToastProps {
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "warning";
  onDismiss?: () => void;
}

/** Spoken before the title: the dot shows the variant by color alone, which a screen reader can't convey. */
const STATUS_LABEL: Record<NonNullable<ToastProps["variant"]>, string> = {
  default: "",
  success: "Success",
  error: "Error",
  warning: "Warning",
};

/** Each status has its own icon, so it doesn't rely on color alone. */
const ICONS = { success: Check, error: X, warning: TriangleAlert };

export function Toast({
  title,
  description,
  variant = "default",
  onDismiss,
}: ToastProps) {
  const c = useThemeColors();
  const { panel } = useArrive(true, 40);
  const styles = React.useMemo(() => createStyles(c), [c]);
  // Status shows as the icon; the surface is the same inverted card for every variant.
  const Icon = variant === "default" ? null : ICONS[variant];
  const token = variant === "error" ? "destructive" : variant === "default" ? "success" : variant;

  return (
    <MotionView
      accessibilityRole="alert"
      style={[styles.toast, panel]}
    >
      <View style={styles.content} accessible accessibilityLabel={[STATUS_LABEL[variant], title, description].filter(Boolean).join(". ")}>
        {Icon ? (
          <View style={[styles.status, { backgroundColor: c[token] }]}>
            <Icon size={13} strokeWidth={3} color={c[`${token}-foreground`]} />
          </View>
        ) : null}
        <View style={styles.textWrap}>
          <Text style={styles.title}>{title}</Text>
          {description ? <Text style={styles.description}>{description}</Text> : null}
        </View>
      </View>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          onPress={onDismiss}
          // 26pt circle + 9pt on every side = the 44pt minimum touch target
          hitSlop={9}
          accessibilityLabel="Dismiss toast"
          style={styles.closeBtn}
        >
          <X size={14} strokeWidth={2.5} color={alpha(c.background, 0.8)} />
        </Pressable>
      ) : null}
    </MotionView>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  toast: { width: "100%", maxWidth: 360, flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", borderRadius: themeStyle.radius.surface, backgroundColor: c.foreground, paddingVertical: sp(14), paddingHorizontal: sp(18), ...elevation("raised") },
  content: { flexDirection: "row", alignItems: "flex-start", gap: sp(12), flex: 1, paddingRight: sp(8) },
  status: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  textWrap: { flex: 1 },
  title: { fontSize: ts(16), lineHeight: ts(22), fontWeight: themeStyle.fontWeight.title, color: c.background },
  description: { fontSize: ts(14), color: alpha(c.background, 0.8), marginTop: 2, lineHeight: ts(20) },
  closeBtn: { width: 26, height: 26, borderRadius: 9999, backgroundColor: alpha(c.background, 0.12), alignItems: "center", justifyContent: "center" },
});

