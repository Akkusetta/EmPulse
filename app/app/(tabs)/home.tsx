import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import Header from "@/components/Header";
import StreakCard from "@/components/StreakCard";
import CheckInCard from "@/components/CheckInCard";
import MoodChip from "@/components/MoodChip";
import ExerciseCard from "@/components/ExerciseCard";
import MoodChart from "@/components/MoodChart";
import QuoteCard from "@/components/StatCard";

import { useTheme } from "@/context/ThemeContext";
import { EMOTIONS } from "@/data/emotions";
import { getRecommendedIntervention } from "@/data/interventions";
import { WEEKLY_MOOD } from "@/data/moodHistory";
import { getQuoteForToday } from "@/data/quotes";

const CURRENT_USER = "Akshat";

export default function HomeScreen() {
  const { theme } = useTheme();
  const [selectedEmotionId, setSelectedEmotionId] = useState<number | null>(null);

  const intervention = useMemo(() => getRecommendedIntervention(), []);
  const quote = useMemo(() => getQuoteForToday(), []);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <View className="mx-auto w-full max-w-3xl">
          <Header userName={CURRENT_USER} />

          <StreakCard />

          <CheckInCard />

          {/* Quick mood selection */}
          <View className="mt-7 flex-row items-center justify-between px-6">
            <Text className="text-lg font-bold" style={{ color: theme.text }}>
              How are you feeling?
            </Text>
            <Pressable onPress={() => router.push("/checkin")} hitSlop={8}>
              <Text className="text-sm font-semibold" style={{ color: theme.secondary }}>
                View All ›
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 14 }}
          >
            {EMOTIONS.map((emotion) => (
              <MoodChip
                key={emotion.id}
                name={emotion.name}
                emoji={emotion.emoji}
                color={emotion.color}
                selected={selectedEmotionId === emotion.id}
                onPress={() =>
                  setSelectedEmotionId((current) =>
                    current === emotion.id ? null : emotion.id
                  )
                }
              />
            ))}
          </ScrollView>

          {/* Recommended intervention */}
          <View className="mt-7 flex-row items-center justify-between px-6">
            <Text className="text-lg font-bold" style={{ color: theme.text }}>
              Today&apos;s Suggested Intervention
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/interventions")} hitSlop={8}>
              <Text className="text-sm font-semibold" style={{ color: theme.secondary }}>
                See All ›
              </Text>
            </Pressable>
          </View>

          <View className="mt-3 px-6">
            <ExerciseCard intervention={intervention} />
          </View>

          {/* Weekly mood + daily quote */}
          <View className="mt-7 flex-row gap-3 px-6">
            <View className="flex-1 rounded-3xl bg-white dark:bg-slate-800 p-4 shadow-sm shadow-slate-900/5">
              <Text className="mb-1 text-sm font-bold" style={{ color: theme.text }}>
                This Week&apos;s Mood
              </Text>
              <MoodChart data={WEEKLY_MOOD} compact width={150} height={110} />
            </View>

            <QuoteCard quote={quote} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
