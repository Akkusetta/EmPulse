import { useState } from "react";
import { View, Text, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import EmotionCard from "@/components/EmotionCard";
import { EMOTIONS } from "@/data/emotions";

export default function CheckInScreen() {
  const [selectedEmotion, setSelectedEmotion] = useState<number | null>(null);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">

      <View className="px-6 pt-4">

        <Text className="text-3xl font-bold">
          How are you feeling?
        </Text>

        <Text className="mt-2 text-slate-500">
          Choose the emotion that best matches how you feel right now.
        </Text>

      </View>

      <FlatList
        data={EMOTIONS}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={{
          padding: 16,
        }}
        renderItem={({ item }) => (
          <EmotionCard
            name={item.name}
            emoji={item.emoji}
            color={item.color}
            selected={selectedEmotion === item.id}
            onPress={() => setSelectedEmotion(item.id)}
          />
        )}
      />

    </SafeAreaView>
  );
}