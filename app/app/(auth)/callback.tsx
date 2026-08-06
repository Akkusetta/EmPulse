import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";

import { useTheme } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabase";

/**
 * Fallback landing spot for the Google OAuth redirect (empulse://auth/callback).
 * Normally WebBrowser.openAuthSessionAsync in AuthContext intercepts this
 * redirect before the OS ever hands it to the app as a deep link — but on
 * some Android configurations the OS opens the app here anyway. This screen
 * makes sure that path still resolves to something valid instead of an
 * "unmatched route" error, and finishes the session exchange itself if
 * AuthContext's promise didn't already do it.
 */
export default function AuthCallbackScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const finish = async () => {
      // If a session already exists (AuthContext's own handler beat us to
      // it), there's nothing left to do — just move on.
      const { data: existing } = await supabase.auth.getSession();
      if (existing.session) {
        router.replace("/");
        return;
      }

      const url = await Linking.getInitialURL();
      if (!url) {
        if (!cancelled) setError("No redirect data received.");
        return;
      }

      const hashIndex = url.indexOf("#");
      if (hashIndex === -1) {
        if (!cancelled) setError("No session tokens in redirect.");
        return;
      }

      const fragment = url.slice(hashIndex + 1);
      const params = new URLSearchParams(fragment);
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");

      if (!access_token || !refresh_token) {
        if (!cancelled) setError(params.get("error_description") ?? "Sign-in was not completed.");
        return;
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });

      if (cancelled) return;

      if (sessionError) {
        setError(sessionError.message);
      } else {
        router.replace("/");
      }
    };

    finish();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <SafeAreaView className="flex-1 items-center justify-center px-8" style={{ backgroundColor: theme.background }}>
      {error ? (
        <>
          <Text className="text-center text-base font-semibold" style={{ color: theme.error }}>
            {error}
          </Text>
          <Text
            className="mt-2 text-center text-sm"
            style={{ color: theme.textSecondary }}
            onPress={() => router.replace("/(auth)/login")}
          >
            Tap to go back to login
          </Text>
        </>
      ) : (
        <View className="items-center">
          <ActivityIndicator color={theme.primary} />
          <Text className="mt-3 text-sm" style={{ color: theme.textSecondary }}>
            Finishing sign-in...
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}