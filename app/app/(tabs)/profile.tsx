import { Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView
      className="flex-1 items-center justify-center px-8"
      style={{ backgroundColor: theme.background }}
    >
      <Text className="text-2xl font-bold" style={{ color: theme.text }}>
        Profile
      </Text>
      {user?.email && (
        <Text className="mt-2 text-center text-sm" style={{ color: theme.textSecondary }}>
          Signed in as {user.email}
        </Text>
      )}

      <Pressable
        onPress={signOut}
        className="mt-8 items-center rounded-xl px-6 py-3"
        style={{ backgroundColor: theme.error }}
      >
        <Text className="text-base font-semibold text-white">Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}