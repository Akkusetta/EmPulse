import { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import {
  DFAW_ITEMS,
  DFAW_INSTRUCTION,
  DFAW_SCALE_VALUES,
  DFAW_SCALE_LOW_LABEL,
  DFAW_SCALE_HIGH_LABEL,
  isDfawComplete,
  DfawAnswers,
  DfawKey,
} from "@/data/dfaw";
import { setDfawDraft, clearDfawDraft } from "@/lib/checkInDraft";

// Declared outside the screen on purpose: components declared inside a
// screen are recreated on every render and would remount on every tap.
function RatingRow({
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
    <View className="mb-5">
      <Text className="mb-2 text-base font-semibold" style={{ color: theme.text }}>
        {label}
      </Text>
      <View className="flex-row gap-2">
        {DFAW_SCALE_VALUES.map((n) => {
          const selected = value === n;
          return (
            <Pressable
              key={n}
              onPress={() => onChange(n)}
              className="flex-1 items-center rounded-xl border py-2.5"
              style={{
                borderColor: selected ? theme.primary : theme.border,
                backgroundColor: selected ? theme.primary : theme.surface,
              }}
            >
              <Text className="text-sm font-semibold" style={{ color: selected ? "#fff" : theme.text }}>
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Check-in, part 1 of 2: the D-FAW emotion ratings. */
export default function CheckInEmotionsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [answers, setAnswers] = useState<Partial<DfawAnswers>>({});

  // Starting a check-in always starts from a clean draft.
  useEffect(() => {
    clearDfawDraft();
  }, []);

  const setAnswer = (key: DfawKey, value: number) => setAnswers((prev) => ({ ...prev, [key]: value }));
  const answeredCount = Object.keys(answers).length;
  const complete = isDfawComplete(answers);

  const onNext = () => {
    if (!isDfawComplete(answers)) return;
    setDfawDraft(answers);
    router.push("/checkin/questions");
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.secondary }}>
          Check-in · 1 of 2
        </Text>
        <Text className="mt-1 text-2xl font-bold" style={{ color: theme.text }}>
          How do you feel right now?
        </Text>
        <Text className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
          {DFAW_INSTRUCTION} Rate each word from {DFAW_SCALE_VALUES[0]} ({DFAW_SCALE_LOW_LABEL.toLowerCase()}) to{" "}
          {DFAW_SCALE_VALUES[DFAW_SCALE_VALUES.length - 1]} ({DFAW_SCALE_HIGH_LABEL.toLowerCase()}).
        </Text>
        <Text className="mt-2 text-xs font-medium" style={{ color: theme.primary }}>
          {answeredCount} / {DFAW_ITEMS.length} answered
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 140 }}>
        {DFAW_ITEMS.map((item) => (
          <RatingRow
            key={item.key}
            label={item.label}
            value={answers[item.key]}
            onChange={(v) => setAnswer(item.key, v)}
          />
        ))}
        <Text className="text-[11px]" style={{ color: theme.textSecondary }}>
          1 = {DFAW_SCALE_LOW_LABEL} · 6 = {DFAW_SCALE_HIGH_LABEL}
        </Text>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t px-6 pb-8 pt-4"
        style={{ backgroundColor: theme.background, borderColor: theme.border }}
      >
        <Pressable
          onPress={onNext}
          disabled={!complete}
          className="items-center rounded-xl py-3.5"
          style={{ backgroundColor: theme.primary, opacity: complete ? 1 : 0.4 }}
        >
          <Text className="text-base font-semibold text-white">
            {complete ? "Next" : `Rate all ${DFAW_ITEMS.length} words to continue`}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}