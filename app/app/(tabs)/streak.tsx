import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/context/ThemeContext";
import StreakCard from "@/components/StreakCard";

/** Not currently in the tab bar — kept as a standalone streak detail route. */
export default function StreakScreen() {
  const { theme } = useTheme();
  return (
    <SafeAreaView className="flex-1 pt-6" style={{ backgroundColor: theme.background }}>
      <Text className="px-6 text-2xl font-bold" style={{ color: theme.text }}>
        Your Streak
      </Text>
      <StreakCard />
    </SafeAreaView>
  );
}
