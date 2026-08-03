import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/context/ThemeContext";

/** Placeholder — will hold the full multi-section conversational check-in. */
export default function CheckInQuestionsScreen() {
  const { theme } = useTheme();
  return (
    <SafeAreaView className="flex-1 items-center justify-center px-8" style={{ backgroundColor: theme.background }}>
      <Text className="text-xl font-bold" style={{ color: theme.text }}>
        More questions coming soon
      </Text>
    </SafeAreaView>
  );
}
