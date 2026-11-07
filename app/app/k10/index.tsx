import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { K10_ITEMS, K10_SCALE_LABELS, scoreK10, isK10Complete, K10Answers, K10Key } from "@/data/k10";

export default function K10SurveyScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [answers, setAnswers] = useState<Partial<K10Answers>>({});
  const [submitting, setSubmitting] = useState(false);

  const setAnswer = (key: K10Key, value: number) => setAnswers((prev) => ({ ...prev, [key]: value }));
  const answeredCount = Object.keys(answers).length;
  const complete = isK10Complete(answers);

  const onSubmit = async () => {
    if (!complete || !user) return;
    setSubmitting(true);

    const scores = scoreK10(answers);

    const { data: alreadySubmitted } = await supabase.rpc("k10_submitted");

    if (!alreadySubmitted) {
      const { error: insertError } = await supabase.from("k10_responses").insert({
        user_id: user.id,
        answers,
        ...scores,
      });
      if (insertError) {
        setSubmitting(false);
        Alert.alert("Something went wrong", insertError.message);
        return;
      }
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ wave_step: "who5" })
      .eq("id", user.id);

    setSubmitting(false);

    if (updateError) {
      Alert.alert("Something went wrong", updateError.message);
      return;
    }

    router.replace("/who5");
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
          Wellbeing Screening (K10)
        </Text>
        <Text className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
          These questions concern how you have been feeling over the past 30 days. This takes about 2 minutes.
        </Text>
        <Text className="mt-2 text-xs font-medium" style={{ color: theme.primary }}>
          {answeredCount} / {K10_ITEMS.length} answered
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}>
        {K10_ITEMS.map((item) => (
          <View key={item.key} className="mb-5">
            <Text className="mb-2 text-base font-semibold" style={{ color: theme.text }}>
              {item.label}
            </Text>
            <View className="flex-row gap-2">
              {K10_SCALE_LABELS.map((label, index) => {
                const value = index + 1;
                const selected = answers[item.key] === value;
                return (
                  <Pressable
                    key={value}
                    onPress={() => setAnswer(item.key, value)}
                    className="flex-1 items-center rounded-xl border py-2.5"
                    style={{
                      borderColor: selected ? theme.primary : theme.border,
                      backgroundColor: selected ? theme.primary : theme.surface,
                    }}
                  >
                    <Text className="text-sm font-semibold" style={{ color: selected ? "#fff" : theme.text }}>
                      {value}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text className="mt-1 text-[11px]" style={{ color: theme.textSecondary }}>
              1 = {K10_SCALE_LABELS[0]} · 5 = {K10_SCALE_LABELS[4]}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t px-6 pb-8 pt-4"
        style={{ backgroundColor: theme.background, borderColor: theme.border }}
      >
        <Pressable
          onPress={onSubmit}
          disabled={!complete || submitting}
          className="items-center rounded-xl py-3.5"
          style={{ backgroundColor: theme.primary, opacity: complete ? 1 : 0.4 }}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">
              {complete ? "Continue" : `Answer all ${K10_ITEMS.length} items to continue`}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}