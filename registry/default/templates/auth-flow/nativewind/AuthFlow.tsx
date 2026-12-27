import * as React from "react";
import { View, Text, TextInput, ScrollView } from "react-native";
import { cn } from "@/lib/utils";
import { Enter, Pressable } from "@/components/ui/Pressable";
import { useShake } from "@/hooks/use-elastic";

export type AuthStep = "login" | "signup" | "forgot" | "otp";

export interface AuthValues {
  email: string;
  password: string;
  name: string;
  otp: string;
}

export interface AuthFlowProps {
  initialStep?: AuthStep;
  appName?: string;
  /**
   * Runs the step against your auth backend: sign in, create the account, send or verify the
   * code. Throw (or reject) with an Error to show its message and stay on the step. Without it
   * the form only demonstrates the flow and accepts any input, so always pass it in an app.
   */
  onSubmit?: (step: AuthStep, values: AuthValues) => Promise<void> | void;
  /** Called after sign-in or code verification succeeds. */
  onSuccess?: (details: { email: string }) => void;
  className?: string;
}

export function AuthFlow({
  initialStep = "login",
  appName = "Nativra Mobile",
  onSubmit,
  onSuccess,
  className,
}: AuthFlowProps) {
  const [step, setStep] = React.useState<AuthStep>(initialStep);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const mounted = React.useRef(true);
  React.useEffect(
    () => () => {
      mounted.current = false;
    },
    []
  );
  React.useEffect(() => {
    if (__DEV__ && !onSubmit) {
      console.warn("AuthFlow: no onSubmit prop, so any credentials are accepted. Pass onSubmit to call your auth backend.");
    }
  }, [onSubmit]);

  const canSubmit =
    step === "otp"
      ? otp.length === 6
      : email.trim() !== "" && (step === "forgot" || password !== "") && (step !== "signup" || name.trim() !== "");

  const goTo = (next: AuthStep) => {
    setError(null);
    setStep(next);
  };

  const handleSubmit = async () => {
    if (loading || !canSubmit) return;
    setLoading(true);
    setError(null);
    try {
      await onSubmit?.(step, { email: email.trim(), password, name: name.trim(), otp });
      if (!mounted.current) return;
      if (step === "login" || step === "otp") onSuccess?.({ email: email.trim() });
      else setStep("otp");
    } catch (err) {
      if (mounted.current) setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  const shake = useShake(error);
  return (
    <ScrollView
      contentContainerClassName="flex-grow justify-center sp-p-6 bg-background"
      className={cn("w-full", className)}
    >
      <View className="w-full max-w-sm mx-auto gap-6">
        {/* Header Branding */}
        <Enter key={`header-${step}`} className="items-center gap-2">
          <View className="h-12 w-12 rounded-card bg-primary items-center justify-center">
            <Text className="type-xl weight-heading text-primary-foreground">NV</Text>
          </View>
          <Text className="type-2xl weight-heading text-foreground text-center">
            {step === "login" && `Welcome to ${appName}`}
            {step === "signup" && "Create an Account"}
            {step === "forgot" && "Reset Password"}
            {step === "otp" && "Verify Code"}
          </Text>
          <Text className="type-xs text-muted-foreground text-center">
            {step === "login" && "Enter your credentials to access your mobile workspace."}
            {step === "signup" && "Join thousands of developers building native UI."}
            {step === "forgot" && "We will send a 6-digit one-time code to your email."}
            {step === "otp" && `Enter the 6-digit code sent to ${email || "your email"}.`}
          </Text>
        </Enter>

        {/* Form Body */}
        <Enter key={`form-${step}`} order={1} className="surface rounded-card sp-p-6 gap-4">
          {step === "signup" && (
            <View className="gap-1.5">
              <Text className="type-xs weight-label text-foreground">Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                accessibilityLabel="Full name"
                autoComplete="name"
                textContentType="name"
                placeholder="Alex Morgan"
                className="field w-full rounded-control sp-px-3.5 sp-py-2.5 type-sm text-foreground"
              />
            </View>
          )}

          {(step === "login" || step === "signup" || step === "forgot") && (
            <View className="gap-1.5">
              <Text className="type-xs weight-label text-foreground">Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCorrect={false}
                accessibilityLabel="Email address"
                autoComplete="email"
                textContentType="emailAddress"
                autoCapitalize="none"
                placeholder="alex@example.com"
                className="field w-full rounded-control sp-px-3.5 sp-py-2.5 type-sm text-foreground"
              />
            </View>
          )}

          {(step === "login" || step === "signup") && (
            <View className="gap-1.5">
              <View className="flex-row items-center justify-between">
                <Text className="type-xs weight-label text-foreground">Password</Text>
                {step === "login" && (
                  <Pressable accessibilityRole="button" onPress={() => goTo("forgot")}>
                    <Text className="type-2xs font-medium text-primary">Forgot?</Text>
                  </Pressable>
                )}
              </View>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                accessibilityLabel="Password"
                autoComplete={step === "signup" ? "new-password" : "current-password"}
                textContentType={step === "signup" ? "newPassword" : "password"}
                placeholder="••••••••"
                className="field w-full rounded-control sp-px-3.5 sp-py-2.5 type-sm text-foreground"
              />
            </View>
          )}

          {step === "otp" && (
            <View className="gap-2 sp-py-2">
              <View className="flex-row justify-center sp-gap-2">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <View
                    key={idx}
                    className="min-h-control w-10 items-center justify-center rounded-control bg-foreground/5"
                  >
                    <Text className="type-lg weight-title font-mono text-foreground">
                      {otp[idx] ?? ""}
                    </Text>
                  </View>
                ))}
              </View>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                accessibilityLabel="Verification code"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                placeholder="Type 6 digits..."
                className="field w-full rounded-control sp-px-3 sp-py-2 text-center type-xs text-foreground"
              />
            </View>
          )}

          {error ? (
            <Enter from={-6}><Text accessibilityRole="alert" className="type-sm leading-[18px] text-destructive">
              {error}
            </Text></Enter>
          ) : null}

          {/* Submit Action */}
          <Pressable style={shake}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading || !canSubmit, busy: loading }}
            disabled={loading || !canSubmit}
            onPress={handleSubmit}
            className={cn(
              "w-full items-center justify-center rounded-control bg-primary sp-py-3",
              !canSubmit && "opacity-50"
            )}
          >
            <Text className="type-sm weight-title text-primary-foreground">
              {loading
                ? "Processing..."
                : step === "login"
                ? "Sign In"
                : step === "signup"
                ? "Create Account"
                : step === "forgot"
                ? "Send Reset Code"
                : "Verify & Enter"}
            </Text>
          </Pressable>
        </Enter>

        {/* Footer Toggle Navigation */}
        <Enter order={2} className="flex-row items-center justify-center sp-gap-1.5 type-xs">
          <Text className="text-muted-foreground type-xs">
            {step === "login" ? "Don't have an account?" : "Already have an account?"}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => goTo(step === "login" ? "signup" : "login")}
          >
            <Text className="type-xs weight-title text-primary">
              {step === "login" ? "Sign Up" : "Sign In"}
            </Text>
          </Pressable>
        </Enter>
      </View>
    </ScrollView>
  );
}

