import { View, Text, Pressable } from "react-native";
import { Play, Clock, BarChart2 } from "lucide-react-native";
import { router } from "expo-router";

import { MeditatingFigure } from "@/components/Illustrations";
import type { Intervention } from "@/data/interventions";

type ExerciseCardProps = {
  intervention: Intervention;
};

/** Card used to surface a single recommended intervention/exercise. */
export default function ExerciseCard({ intervention }: ExerciseCardProps) {
  return (
    <View className="mx-6 flex-row items-center rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 p-4">
      <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-emerald-100 dark:bg-emerald-900/50">
        <MeditatingFigure size={72} />
      </View>

      <View className="ml-4 flex-1">
        <View className="self-start rounded-full bg-emerald-100 dark:bg-emerald-900/60 px-2.5 py-0.5">
          <Text className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            {intervention.category}
          </Text>
        </View>

        <Text className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
          {intervention.title}
        </Text>
        <Text
          numberOfLines={2}
          className="mt-0.5 text-[13px] leading-4 text-slate-500 dark:text-slate-400"
        >
          {intervention.description}
        </Text>

        <View className="mt-2 flex-row items-center gap-3">
          <View className="flex-row items-center">
            <Clock size={13} color="#64748B" />
            <Text className="ml-1 text-xs text-slate-500 dark:text-slate-400">
              {intervention.durationMinutes} min
            </Text>
          </View>
          <View className="flex-row items-center">
            <BarChart2 size={13} color="#64748B" />
            <Text className="ml-1 text-xs text-slate-500 dark:text-slate-400">
              {intervention.difficulty}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={() =>
          router.push({ pathname: "/exercise", params: { id: String(intervention.id) } })
        }
        className="h-12 w-12 items-center justify-center rounded-full bg-emerald-500 active:opacity-80"
      >
        <Play size={18} color="#fff" fill="#fff" style={{ marginLeft: 2 }} />
      </Pressable>
    </View>
  );
}
