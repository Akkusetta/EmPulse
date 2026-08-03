import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/context/ThemeContext";

export default function InsightsScreen() {
  const { theme } = useTheme();

  return (
    <SafeAreaView
      className="flex-1 items-center justify-center px-8"
      style={{ backgroundColor: theme.background }}
    >
      <Text className="text-2xl font-bold" style={{ color: theme.text }}>
        Insights
      </Text>
      <Text
        className="mt-2 text-center text-sm"
        style={{ color: theme.textSecondary }}
      >
        This screen is coming soon as part of the next EmPulse build phase.
      </Text>
    </SafeAreaView>
  );
}
