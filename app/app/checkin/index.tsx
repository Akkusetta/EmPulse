import { useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import EmotionCard from "@/components/EmotionCard";
import { EMOTIONS } from "@/data/emotions";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

export default function CheckInScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [selectedEmotion, setSelectedEmotion] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!selectedEmotion || !user) return;
    const emotion = EMOTIONS.find((e) => e.id === selectedEmotion);
    if (!emotion) return;

    setSubmitting(true);
    const { error } = await supabase.from("check_ins").insert({
      user_id: user.id,
      emotion_id: emotion.id,
      emotion_name: emotion.name,
      score: emotion.score,
    });
    setSubmitting(false);

    if (error) {
      Alert.alert("Couldn't save your check-in", error.message);
      return;
    }

    router.back();
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4">
        <Text className="text-3xl font-bold" style={{ color: theme.text }}>
          How are you feeling?
        </Text>
        <Text className="mt-2" style={{ color: theme.textSecondary }}>
          Choose the emotion that best matches how you feel right now.
        </Text>
      </View>

      <FlatList
        data={EMOTIONS}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        extraData={selectedEmotion}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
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

      <View
        className="absolute bottom-0 left-0 right-0 border-t px-6 pb-8 pt-4"
        style={{ backgroundColor: theme.background, borderColor: theme.border }}
      >
        <Pressable
          onPress={onSubmit}
          disabled={!selectedEmotion || submitting}
          className="items-center rounded-xl py-3.5"
          style={{ backgroundColor: theme.primary, opacity: selectedEmotion ? 1 : 0.4 }}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">Save check-in</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}