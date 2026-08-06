import { View, Text } from "react-native";
import { Flame, Star, Target } from "lucide-react-native";

import GradientView from "@/components/GradientView";

type StreakCardProps = {
  currentStreak: number;
  longestStreak: number;
  goal: number;
};

export default function StreakCard({ currentStreak, longestStreak, goal }: StreakCardProps) {
  return (
    <GradientView
      colors={["#FFE0B2", "#FFCC80"]}
      angle={100}
      className="mx-6 mt-6 rounded-3xl"
    >
      <View className="flex-row items-center p-5">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-white/70">
          <Flame size={30} color="#F97316" fill="#F97316" />
        </View>

        <View className="ml-4 flex-1">
          <Text className="text-sm font-semibold text-orange-700">
            {currentStreak > 0 ? "You're on a roll!" : "Start your streak today"}
          </Text>
          <Text className="mt-0.5 text-2xl font-bold text-slate-900">
            {currentStreak} Day{currentStreak === 1 ? "" : "s"} Streak
          </Text>
          <Text className="mt-1 text-[13px] leading-4 text-slate-700">
            {currentStreak > 0
              ? `You've shown up for yourself for ${currentStreak} days.`
              : "Check in today to get started."}
          </Text>
        </View>

        <View className="ml-2 border-l border-white/60 pl-4">
          <View className="flex-row items-center">
            <Star size={14} color="#B45309" fill="#B45309" />
            <Text className="ml-1.5 text-xs text-slate-700">Longest</Text>
          </View>
          <Text className="mt-0.5 text-sm font-bold text-orange-700">
            {longestStreak} days
          </Text>

          <View className="mt-3 flex-row items-center">
            <Target size={14} color="#B45309" />
            <Text className="ml-1.5 text-xs text-slate-700">Goal</Text>
          </View>
          <Text className="mt-0.5 text-sm font-bold text-orange-700">
            {goal} days
          </Text>
        </View>
      </View>
    </GradientView>
  );
}