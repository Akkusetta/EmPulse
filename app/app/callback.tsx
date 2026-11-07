import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

/**
 * Landing spot for the Google OAuth redirect (empulse://callback), for the
 * case where Android delivers this deep link to the app as a generic
 * navigation event in addition to WebBrowser.openAuthSessionAsync's own
 * capture of it in AuthContext.signInWithGoogle. That primary path is the
 * one actually doing the token exchange — this screen does NOT re-parse
 * the URL itself (that caused a race where this screen would time out
 * even after the real sign-in had already succeeded). It just waits for
 * AuthContext's session state to update, since setSession() there
 * triggers onAuthStateChange app-wide, and gets out of the way once it
 * shows up. The root layout's guard then takes over normal routing.
 */
export default function AuthCallbackScreen() {
  const { theme } = useTheme();
  const { session } = useAuth();
  const router = useRouter();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (session) {
      router.replace("/");
    }
  }, [session, router]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!session) setTimedOut(true);
    }, 10000);
    return () => clearTimeout(timeout);
  }, [session]);

  return (
    <SafeAreaView className="flex-1 items-center justify-center px-8" style={{ backgroundColor: theme.background }}>
      {timedOut ? (
        <>
          <Text className="text-center text-base font-semibold" style={{ color: theme.error }}>
            Sign-in is taking longer than expected.
          </Text>
          <Text
            className="mt-2 text-center text-sm"
            style={{ color: theme.textSecondary }}
            onPress={() => router.replace("/(auth)/login")}
          >
            Tap to go back and try again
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