/** Nativra — ErrorBoundary (StyleSheet). Install: npx nativra-cli add error-boundary */
import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { TriangleAlert } from "lucide-react-native";
import { type ThemeColors, alpha, useThemeColors, themeStyle, ts, sp } from "@/hooks/use-theme-colors";
import { Enter, Pressable } from "@/components/ui/Pressable";

export interface ErrorBoundaryProps {
  children?: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Consumers can attach crash reporting here
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  override render() {
    if (this.state.hasError || !this.props.children) {
      const title = this.props.fallbackTitle ?? "Something went wrong";
      const message =
        this.props.fallbackMessage ??
        this.state.error?.message ??
        "An unexpected rendering error occurred on this screen.";

      return <ErrorFallback title={title} message={message} onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

/** Function component so the fallback can read theme colors (class components can't use hooks). */
function ErrorFallback({ title, message, onReset }: { title: string; message: string; onReset: () => void }) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  return (
    <Enter accessibilityRole="alert" style={styles.container}>
      <View style={styles.header}>
        <TriangleAlert size={ts(20)} color={c.destructive} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.message}>{message}</Text>
      <Pressable onPress={onReset} accessibilityRole="button" accessibilityLabel="Try again" style={styles.button}>
        <Text style={styles.buttonText}>Try Again</Text>
      </Pressable>
    </Enter>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    borderRadius: themeStyle.radius.card,
    backgroundColor: alpha(c.destructive, 0.1),
    padding: sp(20),
  },
  header: { flexDirection: "row", alignItems: "center", gap: sp(8) },
  title: { flexShrink: 1, fontSize: ts(16), fontWeight: themeStyle.fontWeight.title, color: c.destructive },
  message: { marginTop: 6, fontSize: ts(14), lineHeight: ts(20), color: alpha(c.foreground, 0.8) },
  button: {
    marginTop: 16,
    alignSelf: "flex-start",
    borderRadius: themeStyle.radius.control,
    backgroundColor: c.destructive,
    minHeight: themeStyle.control.height,
    justifyContent: "center",
    paddingHorizontal: sp(20),
  },
  buttonText: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c["destructive-foreground"] },
});

