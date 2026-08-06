import { View, Text, Pressable } from "react-native";
import { ArrowRight, Check } from "lucide-react-native";
import { router } from "expo-router";

import GradientView from "@/components/GradientView";
import { SpiritCharacter } from "@/components/Illustrations";

type CheckInCardProps = {
  hasCheckedInToday: boolean;
};

export default function CheckInCard({ hasCheckedInToday }: CheckInCardProps) {
  return (
    <GradientView
      colors={["#8B5CF6", "#5B7FFF"]}
      angle={120}
      className="mx-6 mt-5 rounded-3xl"
    >
      <View className="flex-row items-center p-6">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-bold leading-8 text-white">
            {hasCheckedInToday ? "You've checked in\ntoday" : "How are you\nfeeling today?"}
          </Text>
          <Text className="mt-3 text-[15px] leading-5 text-white/85">
            {hasCheckedInToday
              ? "Nice work. Come back tomorrow to keep your streak going."
              : "Take a moment to check in\nwith yourself."}
          </Text>

          <Pressable
            onPress={() => router.push("/checkin")}
            className="mt-6 flex-row items-center self-start rounded-2xl bg-white py-3.5 pl-6 pr-5 active:opacity-90"
          >
            <Text className="text-base font-semibold text-[#5B7FFF]">
              {hasCheckedInToday ? "Check in again" : "Start Check-in"}
            </Text>
            {hasCheckedInToday ? (
              <Check size={18} color="#5B7FFF" style={{ marginLeft: 8 }} />
            ) : (
              <ArrowRight size={18} color="#5B7FFF" style={{ marginLeft: 8 }} />
            )}
          </Pressable>
        </View>

        <SpiritCharacter size={120} />
      </View>
    </GradientView>
  );
}