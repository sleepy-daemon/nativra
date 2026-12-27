/**
 * Nativra — Login Form Block (React Native StyleSheet)
 * @version 0.3.0
 * @target stylesheet
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add login-form
 */
import React, { useState } from "react";
import { View, StyleSheet, type TextInput, type ViewStyle } from "react-native";
import { Card } from "./Card";
import { Text } from "./Text";
import { Label } from "./Label";
import { Input } from "./Input";
import { Button } from "./Button";
import { Separator } from "./Separator";

import { sp } from "@/hooks/use-theme-colors";
import { Enter } from "@/components/ui/Pressable";
export interface LoginFormProps {
  onSignIn?: (credentials: { email: string; password: string }) => void;
  onForgotPassword?: () => void;
  onSignUp?: () => void;
  isLoading?: boolean;
  style?: ViewStyle;
}

export function LoginForm({
  onSignIn,
  onForgotPassword,
  onSignUp,
  isLoading = false,
  style,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleSubmit = () => {
    if (isLoading) return;
    onSignIn?.({ email, password });
  };

  return (
    <Card padding="lg" style={[styles.card, style]}>
      <Enter order={1} style={styles.header}>
        <Text variant="h2" style={styles.title}>
          Welcome back
        </Text>
        <Text variant="muted" style={styles.subtitle}>
          Enter your email to sign in to your account
        </Text>
      </Enter>

      <View style={styles.form}>
        <Enter order={2} style={styles.field}>
          <Label required>Email</Label>
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            // Read by screen readers instead of the placeholder; the visible Label isn't linked.
            accessibilityLabel="Email"
            // Password managers and iOS/Android autofill fill the field from these.
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            // Keeps the keyboard up while focus moves on (single-line inputs blur on submit).
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        </Enter>

        <Enter order={3} style={styles.field}>
          <View style={styles.passwordRow}>
            <Label required>Password</Label>
            {onForgotPassword && (
              <Button
                variant="link"
                size="xs"
                onPress={onForgotPassword}
              >
                Forgot?
              </Button>
            )}
          </View>
          <Input
            ref={passwordRef}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            accessibilityLabel="Password"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={handleSubmit}
          />
        </Enter>

        <Enter order={4}><Button
          variant="default"
          size="lg"
          loading={isLoading}
          onPress={handleSubmit}
          style={styles.submitBtn}
        >
          Sign in
        </Button></Enter>
      </View>

      <Enter order={5} style={styles.separatorContainer}>
        <Separator />
      </Enter>

      {onSignUp && (
        <Enter order={6} style={styles.footer}>
          <Text variant="muted">Don't have an account?</Text>
          <Button variant="link" size="sm" onPress={onSignUp}>
            Sign up
          </Button>
        </Enter>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
  },
  header: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    textAlign: "center",
  },
  form: {
    gap: sp(16),
  },
  field: {},
  passwordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  submitBtn: {
    marginTop: 8,
  },
  separatorContainer: {
    marginVertical: 24,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: sp(4),
  },
});

