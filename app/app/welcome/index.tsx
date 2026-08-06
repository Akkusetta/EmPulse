import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { markWelcomeSeen } from "@/lib/onboardingStorage";

export default function WelcomeScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  const onContinue = () => {
    markWelcomeSeen();
    // Let the root layout's route guard decide where to send them next
    // (consent, login, PANAS, or dashboard) based on current state.
    router.replace("/");
  };

  return (
    <SafeAreaView className="flex-1 px-8" style={{ backgroundColor: theme.background }}>
      <View className="flex-1 items-center justify-center">
        <View className="flex-row items-baseline mb-2">
          <Text className="text-4xl font-extrabold" style={{ color: theme.secondary }}>
            Em
          </Text>
          <Text className="text-4xl font-extrabold" style={{ color: theme.text }}>
            Pulse
          </Text>
        </View>
        <Text
          className="mt-2 text-center text-base"
          style={{ color: theme.textSecondary }}
        >
          Track your mood, build healthy habits, and understand your
          emotional patterns over time.
        </Text>
      </View>

      <Pressable
        onPress={onContinue}
        className="mb-10 items-center rounded-xl py-3.5"
        style={{ backgroundColor: theme.primary }}
      >
        <Text className="text-base font-semibold text-white">Get Started</Text>
      </Pressable>
    </SafeAreaView>
  );
}