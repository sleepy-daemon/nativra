/** Nativra — ErrorBoundary (NativeWind). Install: npx nativra-cli add error-boundary */
import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { Text, View } from "react-native";
import { TriangleAlert } from "lucide-react-native";
import { Enter, Pressable } from "@/components/ui/Pressable";
import { useThemeColors, ts } from "@/hooks/use-theme-colors";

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

/** Function component, because class components can't use hooks. */
function WarningIcon() {
  return <TriangleAlert size={ts(20)} color={useThemeColors().destructive} />;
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

      return (
        <Enter
          accessibilityRole="alert"
          className="rounded-card bg-destructive/10 sp-p-5"
        >
          <View className="flex-row items-center sp-gap-2">
            <WarningIcon />
            <Text className="shrink type-base weight-title text-destructive">
              {title}
            </Text>
          </View>
          <Text className="mt-1.5 type-sm text-foreground/80">
            {message}
          </Text>
          <Pressable
            onPress={this.handleReset}
            accessibilityRole="button"
            accessibilityLabel="Try again"
            className="mt-4 min-h-control justify-center self-start rounded-control bg-destructive sp-px-5"
          >
            <Text className="type-sm weight-label text-destructive-foreground">Try Again</Text>
          </Pressable>
        </Enter>
      );
    }

    return this.props.children;
  }
}

