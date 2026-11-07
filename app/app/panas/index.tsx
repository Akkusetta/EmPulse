import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  PANAS_ITEMS,
  PANAS_SCALE_LABELS,
  scorePanas,
  isPanasComplete,
  PanasAnswers,
  PanasKey,
} from "@/data/panas";

export default function PanasSurveyScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [answers, setAnswers] = useState<Partial<PanasAnswers>>({});
  const [submitting, setSubmitting] = useState(false);

  const setAnswer = (key: PanasKey, value: number) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const answeredCount = Object.keys(answers).length;
  const complete = isPanasComplete(answers);

  const onSubmit = async () => {
    if (!complete || !user) return;
    setSubmitting(true);

    const { positive_score, negative_score } = scorePanas(answers);

    // Figure out which wave this is from the participant's profile
    // (0 = baseline, 1+ = scheduled retests).
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("retest_wave, retest_interval_days")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      setSubmitting(false);
      Alert.alert("Something went wrong", profileError.message);
      return;
    }

    const wave = profile?.retest_wave ?? 0;

    // If a response for this wave already exists (e.g. a previous attempt's
    // insert succeeded but the profile update after it failed), don't try
    // to insert again — panas_responses is intentionally insert-only, with
    // no SELECT policy either (so participants can't review past scores).
    // This RPC only answers true/false without exposing any answer data.
    const { data: alreadySubmitted } = await supabase.rpc("panas_wave_submitted", {
      check_wave: wave,
    });

    if (!alreadySubmitted) {
      const { error: insertError } = await supabase.from("panas_responses").insert({
        user_id: user.id,
        wave,
        answers,
        positive_score,
        negative_score,
      });

      if (insertError) {
        setSubmitting(false);
        Alert.alert("Something went wrong", insertError.message);
        return;
      }
    }

    const now = new Date();
    const intervalDays = profile?.retest_interval_days ?? null;
    const nextDue =
      intervalDays != null
        ? new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000).toISOString()
        : null;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        baseline_completed_at: wave === 0 ? now.toISOString() : undefined,
        retest_wave: wave + 1,
        next_retest_due_at: nextDue,
        wave_step: null, // this wave's assessments are complete
      })
      .eq("id", user.id);

    setSubmitting(false);

    if (updateError) {
      Alert.alert("Something went wrong", updateError.message);
      return;
    }

    router.replace("/(tabs)/home");
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
          Quick check-in survey
        </Text>
        <Text className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
          Indicate the extent you have felt this way over the past week. This is
          used for research purposes only and takes about 2 minutes.
        </Text>
        <Text className="mt-2 text-xs font-medium" style={{ color: theme.primary }}>
          {answeredCount} / {PANAS_ITEMS.length} answered
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}>
        {PANAS_ITEMS.map((item) => (
          <View key={item.key} className="mb-5">
            <Text className="mb-2 text-base font-semibold" style={{ color: theme.text }}>
              {item.label}
            </Text>
            <View className="flex-row gap-2">
              {PANAS_SCALE_LABELS.map((label, index) => {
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
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: selected ? "#fff" : theme.text }}
                    >
                      {value}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text className="mt-1 text-[11px]" style={{ color: theme.textSecondary }}>
              1 = {PANAS_SCALE_LABELS[0]} · 5 = {PANAS_SCALE_LABELS[4]}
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
              {complete ? "Submit" : `Answer all ${PANAS_ITEMS.length} items to continue`}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}