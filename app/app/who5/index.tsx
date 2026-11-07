import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  WHO5_ITEMS, WHO5_SCALE_LABELS, WHO5_PREAMBLE,
  scoreWho5, isWho5Complete, Who5Answers, Who5Key,
} from "@/data/who5";

export default function Who5SurveyScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [answers, setAnswers] = useState<Partial<Who5Answers>>({});
  const [submitting, setSubmitting] = useState(false);

  const setAnswer = (key: Who5Key, value: number) => setAnswers((prev) => ({ ...prev, [key]: value }));
  const answeredCount = Object.keys(answers).length;
  const complete = isWho5Complete(answers);

  const onSubmit = async () => {
    if (!complete || !user) return;
    setSubmitting(true);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("retest_wave")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      setSubmitting(false);
      Alert.alert("Something went wrong", profileError.message);
      return;
    }

    const wave = profile?.retest_wave ?? 0;
    const scores = scoreWho5(answers);

    const { data: alreadySubmitted } = await supabase.rpc("who5_wave_submitted", { check_wave: wave });

    if (!alreadySubmitted) {
      const { error: insertError } = await supabase.from("who5_responses").insert({
        user_id: user.id,
        wave,
        answers,
        raw_score: scores.raw_score,
        percentage_score: scores.percentage_score,
      });
      if (insertError) {
        setSubmitting(false);
        Alert.alert("Something went wrong", insertError.message);
        return;
      }
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ wave_step: "panas" })
      .eq("id", user.id);

    setSubmitting(false);

    if (updateError) {
      Alert.alert("Something went wrong", updateError.message);
      return;
    }

    router.replace("/panas");
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
          Wellbeing Index (WHO-5)
        </Text>
        <Text className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
          {WHO5_PREAMBLE}
        </Text>
        <Text className="mt-2 text-xs font-medium" style={{ color: theme.primary }}>
          {answeredCount} / {WHO5_ITEMS.length} answered
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}>
        {WHO5_ITEMS.map((item) => (
          <View key={item.key} className="mb-6">
            <Text className="mb-2 text-base font-semibold" style={{ color: theme.text }}>
              {item.label}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {WHO5_SCALE_LABELS.map((label, value) => {
                const selected = answers[item.key] === value;
                return (
                  <Pressable
                    key={value}
                    onPress={() => setAnswer(item.key, value)}
                    className="items-center rounded-xl border px-2.5 py-2"
                    style={{
                      borderColor: selected ? theme.primary : theme.border,
                      backgroundColor: selected ? theme.primary : theme.surface,
                      minWidth: "31%",
                    }}
                  >
                    <Text className="text-center text-[11px] font-semibold" style={{ color: selected ? "#fff" : theme.text }}>
                      {value} · {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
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
              {complete ? "Continue" : `Answer all ${WHO5_ITEMS.length} items to continue`}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}