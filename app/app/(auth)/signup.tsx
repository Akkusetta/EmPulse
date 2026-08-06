import { useState } from "react";
import { Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

const schema = z
  .object({
    email: z.string().min(1, "Email is required").email("Enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
type FormValues = z.infer<typeof schema>;

export default function SignupScreen() {
  const { theme } = useTheme();
  const { signUpWithEmail, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setFormError(null);
    setConfirmMessage(null);
    const { error } = await signUpWithEmail(values.email, values.password);
    if (error) {
      setFormError(error);
    } else {
      setConfirmMessage("Check your email to confirm your account before logging in.");
    }
  };

  const onGoogle = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    setGoogleLoading(false);
    if (error) setFormError(error);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1"
      style={{ backgroundColor: theme.background }}
    >
      <SafeAreaView className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold" style={{ color: theme.text }}>
          Create your account
        </Text>
        <Text className="mt-2 mb-8 text-sm" style={{ color: theme.textSecondary }}>
          Start building your streak with EmPulse.
        </Text>

        <Text className="mb-1 text-sm font-medium" style={{ color: theme.text }}>
          Email
        </Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="you@example.com"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              className="mb-1 rounded-xl border text-base"
              style={{
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: theme.surface,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderWidth: 1,
              }}
            />
          )}
        />
        {errors.email && (
          <Text className="mb-2 text-xs" style={{ color: theme.error }}>
            {errors.email.message}
          </Text>
        )}

        <Text className="mb-1 mt-3 text-sm font-medium" style={{ color: theme.text }}>
          Password
        </Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="At least 6 characters"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoComplete="password-new"
              secureTextEntry
              className="mb-1 rounded-xl border text-base"
              style={{
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: theme.surface,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderWidth: 1,
              }}
            />
          )}
        />
        {errors.password && (
          <Text className="mb-2 text-xs" style={{ color: theme.error }}>
            {errors.password.message}
          </Text>
        )}

        <Text className="mb-1 mt-3 text-sm font-medium" style={{ color: theme.text }}>
          Confirm password
        </Text>
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="••••••••"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              secureTextEntry
              className="mb-1 rounded-xl border text-base"
              style={{
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: theme.surface,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderWidth: 1,
              }}
            />
          )}
        />
        {errors.confirmPassword && (
          <Text className="mb-2 text-xs" style={{ color: theme.error }}>
            {errors.confirmPassword.message}
          </Text>
        )}

        {formError && (
          <Text className="mt-2 text-sm" style={{ color: theme.error }}>
            {formError}
          </Text>
        )}
        {confirmMessage && (
          <Text className="mt-2 text-sm" style={{ color: theme.success }}>
            {confirmMessage}
          </Text>
        )}

        <Pressable
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="mt-6 items-center rounded-xl py-3.5"
          style={{ backgroundColor: theme.primary, opacity: isSubmitting ? 0.7 : 1 }}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">Sign up</Text>
          )}
        </Pressable>

        <Pressable
          onPress={onGoogle}
          disabled={googleLoading}
          className="mt-3 flex-row items-center justify-center rounded-xl border py-3.5"
          style={{ borderColor: theme.border, opacity: googleLoading ? 0.7 : 1 }}
        >
          {googleLoading ? (
            <ActivityIndicator color={theme.text} />
          ) : (
            <Text className="text-base font-semibold" style={{ color: theme.text }}>
              Continue with Google
            </Text>
          )}
        </Pressable>

        <Pressable className="mt-8 items-center" onPress={() => router.push("/(auth)/login")}>
          <Text style={{ color: theme.textSecondary }}>
            Already have an account?{" "}
            <Link href="/(auth)/login">
              <Text style={{ color: theme.primary, fontWeight: "600" }}>Log in</Text>
            </Link>
          </Text>
        </Pressable>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}