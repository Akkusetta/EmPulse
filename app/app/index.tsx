import { View, ActivityIndicator } from "react-native";

import { useTheme } from "@/context/ThemeContext";

/**
 * Renders nothing but a spinner — the root layout's route guard handles
 * sending the user to welcome / consent / login / panas / home based on
 * their current state. Keeping this dumb avoids a flash of the wrong
 * screen before the guard's effect runs.
 */
export default function Index() {
  const { theme } = useTheme();

  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.background }}>
      <ActivityIndicator color={theme.primary} />
    </View>
  );
}