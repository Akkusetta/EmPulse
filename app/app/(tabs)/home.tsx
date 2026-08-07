import { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";

import Header from "@/components/Header";
import StreakCard from "@/components/StreakCard";
import CheckInCard from "@/components/CheckInCard";
import MoodChip from "@/components/MoodChip";
import ExerciseCard from "@/components/ExerciseCard";
import MoodChart from "@/components/MoodChart";
import QuoteCard from "@/components/StatCard";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useCheckIns } from "@/hooks/useCheckIns";
import { EMOTIONS } from "@/data/emotions";
import { getRecommendedIntervention } from "@/data/interventions";
import { getQuoteForToday } from "@/data/quotes";

const DEFAULT_GOAL_DAYS = 30;

export default function HomeScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [selectedEmotionId, setSelectedEmotionId] = useState<number | null>(null);
  const [displayName, setDisplayName] = useState<string>("");
  const [goalDays, setGoalDays] = useState<number>(DEFAULT_GOAL_DAYS);

  const {
    currentStreak,
    longestStreak,
    weeklyMood,
    hasCheckedInToday,
    loading,
    refresh,
  } = useCheckIns(user?.id);

  const intervention = useMemo(() => getRecommendedIntervention(), []);
  const quote = useMemo(() => getQuoteForToday(), []);

  const loadProfile = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("profiles")
      .select("display_name, email, retest_interval_days")
      .eq("id", user.id)
      .single();

    if (data) {
      setDisplayName(data.display_name || data.email?.split("@")[0] || "there");
      setGoalDays(data.retest_interval_days ?? DEFAULT_GOAL_DAYS);
    }
  }, [user]);

useEffect(() => {
    let ignore = false;

    (async () => {
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("display_name, email, retest_interval_days")
        .eq("id", user.id)
        .maybeSingle();

      if (ignore || !data) return;
      setDisplayName(data.display_name || data.email?.split("@")[0] || "there");
      setGoalDays(data.retest_interval_days ?? DEFAULT_GOAL_DAYS);
    })();

    return () => {
      ignore = true;
    };
  }, [user]);

  // Refresh check-ins whenever the screen regains focus, so submitting a
  // check-in and navigating back immediately updates the streak/chart.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              refresh();
              loadProfile();
            }}
            tintColor={theme.primary}
          />
        }
      >
        <View className="mx-auto w-full max-w-3xl">
          <Header userName={displayName || "there"} />

          <StreakCard
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            goal={goalDays}
          />

          <CheckInCard hasCheckedInToday={hasCheckedInToday} />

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

          {/* Weekly mood (real, from check_ins) + daily quote */}
          <View className="mt-7 flex-row gap-3 px-6">
            <View className="flex-1 rounded-3xl bg-white dark:bg-slate-800 p-4 shadow-sm shadow-slate-900/5">
              <Text className="mb-1 text-sm font-bold" style={{ color: theme.text }}>
                This Week&apos;s Mood
              </Text>
              <MoodChart data={weeklyMood} compact width={150} height={110} />
            </View>

            <QuoteCard quote={quote} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}