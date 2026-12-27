/**
 * Nativra — Label (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add label
 */
import React from "react";
import { Text, View, type TextProps } from "react-native";

export interface LabelProps extends TextProps {
  children: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Label({
  children,
  required = false,
  disabled = false,
  className = "",
  style,
  ...props
}: LabelProps) {
  return (
    <View className="flex-row items-center mb-1.5">
      <Text
        accessibilityRole="text"
        className={`type-sm weight-label text-foreground ${
          disabled ? "opacity-50" : ""
        } ${className}`.trim()}
        style={style}
        {...props}
      >
        {children}
      </Text>
      {required ? (
        <Text className="text-destructive ml-1 type-sm weight-title" accessibilityLabel="required">
          *
        </Text>
      ) : null}
    </View>
  );
}

