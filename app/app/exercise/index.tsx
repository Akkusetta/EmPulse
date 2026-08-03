import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";

import { useTheme } from "@/context/ThemeContext";
import { MeditatingFigure } from "@/components/Illustrations";
import { PrimaryButton } from "@/components/Buttons";
import { INTERVENTIONS } from "@/data/interventions";

export default function ExerciseScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const intervention =
    INTERVENTIONS.find((i) => String(i.id) === params.id) ?? INTERVENTIONS[0];

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="flex-row justify-end px-6 pt-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <X size={22} color={theme.textSecondary} />
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center px-8">
        <MeditatingFigure size={140} />

        <Text className="mt-6 text-2xl font-bold" style={{ color: theme.text }}>
          {intervention.title}
        </Text>
        <Text
          className="mt-2 text-center text-sm leading-5"
          style={{ color: theme.textSecondary }}
        >
          {intervention.description}
        </Text>

        <PrimaryButton
          label="Begin Session"
          className="mt-10 w-full"
          onPress={() => router.push({ pathname: "/exercise/timer", params: { id: String(intervention.id) } })}
        />
      </View>
    </SafeAreaView>
  );
}
