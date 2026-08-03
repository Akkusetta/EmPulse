import { View, Text, Pressable } from "react-native";
import { ArrowRight } from "lucide-react-native";
import { router } from "expo-router";

import GradientView from "@/components/GradientView";
import { SpiritCharacter } from "@/components/Illustrations";

export default function CheckInCard() {
  return (
    <GradientView
      colors={["#8B5CF6", "#5B7FFF"]}
      angle={120}
      className="mx-6 mt-5 rounded-3xl"
    >
      <View className="flex-row items-center p-6">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-bold leading-8 text-white">
            How are you{"\n"}feeling today?
          </Text>
          <Text className="mt-3 text-[15px] leading-5 text-white/85">
            Take a moment to check in{"\n"}with yourself.
          </Text>

          <Pressable
            onPress={() => router.push("/checkin")}
            className="mt-6 flex-row items-center self-start rounded-2xl bg-white py-3.5 pl-6 pr-5 active:opacity-90"
          >
            <Text className="text-base font-semibold text-[#5B7FFF]">
              Start Check-in
            </Text>
            <ArrowRight size={18} color="#5B7FFF" style={{ marginLeft: 8 }} />
          </Pressable>
        </View>

        <SpiritCharacter size={120} />
      </View>
    </GradientView>
  );
}
