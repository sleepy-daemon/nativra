/**
 * Nativra — Login Form Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add login-form
 */
import React, { useState } from "react";
import { View, type TextInput } from "react-native";
import { Card } from "./Card";
import { Text } from "./Text";
import { Label } from "./Label";
import { Input } from "./Input";
import { Button } from "./Button";
import { Separator } from "./Separator";
import { Enter } from "@/components/ui/Pressable";

export interface LoginFormProps {
  onSignIn?: (credentials: { email: string; password: string }) => void;
  onForgotPassword?: () => void;
  onSignUp?: () => void;
  isLoading?: boolean;
}

export function LoginForm({
  onSignIn,
  onForgotPassword,
  onSignUp,
  isLoading = false,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleSubmit = () => {
    if (isLoading) return;
    onSignIn?.({ email, password });
  };

  return (
    <Card padding="lg" className="w-full max-w-sm">
      <Enter order={1} className="mb-6">
        <Text variant="h2" className="text-center mb-1">
          Welcome back
        </Text>
        <Text variant="muted" className="text-center">
          Enter your email to sign in to your account
        </Text>
      </Enter>

      <View className="sp-gap-4">
        <Enter order={2}>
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

        <Enter order={3}>
          <View className="flex-row items-center justify-between">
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
          className="mt-2"
        >
          Sign in
        </Button></Enter>
      </View>

      <Enter order={5} className="my-6">
        <Separator />
      </Enter>

      {onSignUp && (
        <Enter order={6} className="flex-row items-center justify-center sp-gap-1">
          <Text variant="muted">Don't have an account?</Text>
          <Button variant="link" size="sm" onPress={onSignUp}>
            Sign up
          </Button>
        </Enter>
      )}
    </Card>
  );
}

