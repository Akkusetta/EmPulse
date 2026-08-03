import { useEffect, useState } from "react";
import { Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";

import { useTheme } from "@/context/ThemeContext";
import { INTERVENTIONS } from "@/data/interventions";

export default function ExerciseTimerScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const intervention =
    INTERVENTIONS.find((i) => String(i.id) === params.id) ?? INTERVENTIONS[0];

  const [secondsLeft, setSecondsLeft] = useState(intervention.durationMinutes * 60);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <SafeAreaView className="flex-1 items-center justify-center" style={{ backgroundColor: theme.background }}>
      <Pressable onPress={() => router.back()} className="absolute right-6 top-6 p-2">
        <X size={22} color={theme.textSecondary} />
      </Pressable>

      <Text className="text-lg font-semibold" style={{ color: theme.textSecondary }}>
        {intervention.title}
      </Text>

      <Text className="mt-4 text-6xl font-bold" style={{ color: theme.text }}>
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </Text>

      <Text className="mt-6 text-sm" style={{ color: theme.textSecondary }}>
        {secondsLeft > 0 ? "Breathe slowly and stay present." : "Nicely done. 🎉"}
      </Text>
    </SafeAreaView>
  );
}
