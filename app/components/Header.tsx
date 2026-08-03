import { View, Text, Pressable } from "react-native";
import { Bell } from "lucide-react-native";
import { router } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import Avatar from "@/components/Avatar";

type HeaderProps = {
  userName: string;
  hasUnreadNotifications?: boolean;
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function getFormattedDate() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function Header({ userName, hasUnreadNotifications = true }: HeaderProps) {
  const { theme } = useTheme();

  return (
    <View className="px-6 pt-3">
      {/* Brand row */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-baseline">
          <Text className="text-2xl font-extrabold" style={{ color: theme.secondary }}>
            Em
          </Text>
          <Text className="text-2xl font-extrabold" style={{ color: theme.text }}>
            Pulse
          </Text>
        </View>

        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            className="rounded-full bg-white dark:bg-slate-800 p-3 shadow-sm"
          >
            <Bell size={20} color={theme.text} />
            {hasUnreadNotifications && (
              <View
                className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2"
                style={{ backgroundColor: theme.secondary, borderColor: theme.background }}
              />
            )}
          </Pressable>

          <Pressable onPress={() => router.push("/(tabs)/profile")}>
            <Avatar name={userName} size={44} />
          </Pressable>
        </View>
      </View>

      <Text className="mt-1 text-xs font-medium tracking-wide" style={{ color: theme.textSecondary }}>
        Emotional Pulse
      </Text>

      {/* Greeting */}
      <Text className="mt-5 text-3xl font-bold" style={{ color: theme.text }}>
        {getGreeting()}, {userName} 👋
      </Text>
      <Text className="mt-1 text-base" style={{ color: theme.textSecondary }}>
        {getFormattedDate()}
      </Text>
    </View>
  );
}
