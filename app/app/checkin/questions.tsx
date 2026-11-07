import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { scoreDfaw } from "@/data/dfaw";
import {
  WEMWBS_TITLE,
  WEMWBS_INSTRUCTION,
  WEMWBS_COPYRIGHT,
  WEMWBS_SCALE_LABELS,
  WEMWBS_ITEMS,
  isWemwbsComplete,
  scoreWemwbs,
  WemwbsAnswers,
  WemwbsKey,
} from "@/data/wemwbs";
import { getDfawDraft, clearDfawDraft } from "@/lib/checkInDraft";

// Declared outside the screen on purpose (see the note in checkin/index.tsx).
function StatementRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  const { theme } = useTheme();
  return (
    <View className="mb-6">
      <Text className="mb-2 text-base font-semibold" style={{ color: theme.text }}>
        {label}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {WEMWBS_SCALE_LABELS.map((optionLabel, index) => {
          const score = index + 1;
          const selected = value === score;
          return (
            <Pressable
              key={score}
              onPress={() => onChange(score)}
              className="items-center rounded-xl border px-2.5 py-2"
              style={{
                borderColor: selected ? theme.primary : theme.border,
                backgroundColor: selected ? theme.primary : theme.surface,
                minWidth: "31%",
              }}
            >
              <Text className="text-center text-[11px] font-semibold" style={{ color: selected ? "#fff" : theme.text }}>
                {score} · {optionLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Check-in, part 2 of 2: the WEMWBS statements. Submitting here saves the
 * whole check-in (part 1 + part 2) as one row.
 */
export default function CheckInStatementsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [answers, setAnswers] = useState<Partial<WemwbsAnswers>>({});
  const [submitting, setSubmitting] = useState(false);

  const draft = getDfawDraft();

  const setAnswer = (key: WemwbsKey, value: number) => setAnswers((prev) => ({ ...prev, [key]: value }));
  const answeredCount = Object.keys(answers).length;
  const complete = isWemwbsComplete(answers);

  const onSubmit = async () => {
    if (!isWemwbsComplete(answers) || !draft || !user || submitting) return;
    setSubmitting(true);

    const dfaw = scoreDfaw(draft);
    const { total } = scoreWemwbs(answers);

    const { error } = await supabase.from("check_ins").insert({
      user_id: user.id,
      score: dfaw.display_score, // drives the weekly mood chart
      dfaw_answers: draft,
      dfaw_ac: dfaw.ac,
      dfaw_ap: dfaw.ap,
      dfaw_dp: dfaw.dp,
      dfaw_tv: dfaw.tv,
      dfaw_be: dfaw.be,
      dfaw_overall: dfaw.overall,
      wemwbs_answers: answers,
      wemwbs_total: total,
    });

    setSubmitting(false);

    if (error) {
      Alert.alert("Couldn't save your check-in", error.message);
      return;
    }

    clearDfawDraft();
    router.dismissAll();
  };

  if (!draft) {
    return (
      <SafeAreaView
        className="flex-1 items-center justify-center px-8"
        style={{ backgroundColor: theme.background }}
      >
        <Text className="text-center text-base font-semibold" style={{ color: theme.text }}>
          Let&apos;s start your check-in from the beginning.
        </Text>
        <Pressable
          onPress={() => router.replace("/checkin")}
          className="mt-6 items-center rounded-xl px-6 py-3"
          style={{ backgroundColor: theme.primary }}
        >
          <Text className="text-base font-semibold text-white">Start check-in</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.secondary }}>
          Check-in · 2 of 2
        </Text>
        <Text className="mt-1 text-2xl font-bold" style={{ color: theme.text }}>
          {WEMWBS_TITLE}
        </Text>
        <Text className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
          {WEMWBS_INSTRUCTION}
        </Text>
        <Text className="mt-2 text-xs font-medium" style={{ color: theme.primary }}>
          {answeredCount} / {WEMWBS_ITEMS.length} answered
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 140 }}>
        {WEMWBS_ITEMS.map((item) => (
          <StatementRow
            key={item.key}
            label={item.label}
            value={answers[item.key]}
            onChange={(v) => setAnswer(item.key, v)}
          />
        ))}
        <Text className="text-[11px]" style={{ color: theme.textSecondary }}>
          {WEMWBS_COPYRIGHT}
        </Text>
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
              {complete ? "Save check-in" : `Answer all ${WEMWBS_ITEMS.length} statements to save`}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}