import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

type InfoScheduleData = {
  age: string;
  gender: string;
  state_ut: string;
  area_of_residence: string;
  current_status: string;
  education_qualification: string;
  course_field: string;
  year_semester: string;
  occupation: string;
  marital_status: string;
  living_arrangement: string;
  phone_os: string;
  phone_usage: string;
  medical_health_issue: string;
  mental_health_issue: string;
};

type FieldKey = keyof InfoScheduleData;

function generateParticipantCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous characters
  let code = "EMP-";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

const initialData: InfoScheduleData = {
  age: "",
  gender: "",
  state_ut: "",
  area_of_residence: "",
  current_status: "",
  education_qualification: "",
  course_field: "",
  year_semester: "",
  occupation: "",
  marital_status: "",
  living_arrangement: "",
  phone_os: "",
  phone_usage: "",
  medical_health_issue: "",
  mental_health_issue: "",
};

// Fields that must be a non-empty selection/text before submission is allowed.
const REQUIRED_FIELDS: FieldKey[] = [
  "age", "gender", "state_ut", "area_of_residence", "current_status",
  "education_qualification", "course_field", "year_semester",
  "marital_status", "living_arrangement", "phone_os", "phone_usage",
];

// ---------------------------------------------------------------------
// Form building blocks. These MUST live outside InfoScheduleScreen: if they
// were declared inside it, every keystroke would re-render the screen,
// recreate them as new component types, and React would remount them —
// making each text field lose focus after every character typed.
// ---------------------------------------------------------------------

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { theme } = useTheme();
  return (
    <View className="mb-6">
      <Text className="mb-3 text-sm font-bold uppercase tracking-wide" style={{ color: theme.secondary }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Label({ text }: { text: string }) {
  const { theme } = useTheme();
  return (
    <Text className="mb-1.5 mt-3 text-sm font-medium" style={{ color: theme.text }}>
      {text}
    </Text>
  );
}

function TextField({
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: "numeric" | "default";
}) {
  const { theme } = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.textSecondary}
      keyboardType={keyboardType}
      className="rounded-xl border text-base"
      style={{
        borderColor: theme.border,
        color: theme.text,
        backgroundColor: theme.surface,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
      }}
    />
  );
}

function ChipGroup({
  value,
  options,
  onSelect,
}: {
  value: string;
  options: string[];
  onSelect: (v: string) => void;
}) {
  const { theme } = useTheme();
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((opt) => {
        const selected = value === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            className="rounded-full border px-4 py-2"
            style={{
              borderColor: selected ? theme.primary : theme.border,
              backgroundColor: selected ? theme.primary : theme.surface,
            }}
          >
            <Text className="text-sm font-medium" style={{ color: selected ? "#fff" : theme.text }}>
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function YesNoToggle({
  value,
  onChange,
}: {
  value: boolean | null;
  onChange: (v: boolean) => void;
}) {
  const { theme } = useTheme();
  return (
    <View className="flex-row gap-2">
      {(["No", "Yes"] as const).map((label) => {
        const boolVal = label === "Yes";
        const selected = value === boolVal;
        return (
          <Pressable
            key={label}
            onPress={() => onChange(boolVal)}
            className="rounded-full border px-5 py-2"
            style={{
              borderColor: selected ? theme.primary : theme.border,
              backgroundColor: selected ? theme.primary : theme.surface,
            }}
          >
            <Text className="text-sm font-medium" style={{ color: selected ? "#fff" : theme.text }}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------

export default function InfoScheduleScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<InfoScheduleData>(initialData);
  const [hasMedicalIssue, setHasMedicalIssue] = useState<boolean | null>(null);
  const [hasMentalHealthIssue, setHasMentalHealthIssue] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: FieldKey, value: string) => setData((d) => ({ ...d, [key]: value }));

  const ageNum = parseInt(data.age, 10);
  const ageValid = Number.isInteger(ageNum) && ageNum >= 10 && ageNum <= 100;

  const complete =
    ageValid &&
    REQUIRED_FIELDS.every((k) => data[k].trim().length > 0) &&
    hasMedicalIssue !== null &&
    hasMentalHealthIssue !== null &&
    (hasMedicalIssue === false || data.medical_health_issue.trim().length > 0) &&
    (hasMentalHealthIssue === false || data.mental_health_issue.trim().length > 0);

  const fail = (message: string) => {
    setSubmitting(false);
    Alert.alert("Something went wrong", message);
  };

  const onSubmit = async () => {
    if (!complete || !user || submitting) return;
    setSubmitting(true);

    // Safe to retry: if an earlier attempt saved the schedule but failed
    // before advancing to the next step, skip straight to advancing.
    const { data: alreadySubmitted } = await supabase.rpc("info_schedule_submitted");

    if (!alreadySubmitted) {
      // Reuse the participant code if an earlier attempt already assigned one.
      const { data: profile } = await supabase
        .from("profiles")
        .select("participant_code")
        .eq("id", user.id)
        .maybeSingle();

      let code: string | null = profile?.participant_code ?? null;

      for (let attempt = 0; attempt < 5 && !code; attempt++) {
        const candidate = generateParticipantCode();
        const { error } = await supabase
          .from("profiles")
          .update({ participant_code: candidate })
          .eq("id", user.id);
        if (!error) {
          code = candidate;
        } else if (error.code !== "23505") {
          // 23505 = code already taken (astronomically unlikely) -> try another
          fail(error.message);
          return;
        }
      }

      if (!code) {
        fail("Couldn't generate a participant code. Please try again.");
        return;
      }

      const { error: insertError } = await supabase.from("sociodemographic_data").insert({
        user_id: user.id,
        participant_code: code,
        age: ageNum,
        gender: data.gender,
        state_ut: data.state_ut.trim(),
        area_of_residence: data.area_of_residence,
        current_status: data.current_status,
        education_qualification: data.education_qualification,
        course_field: data.course_field.trim(),
        year_semester: data.year_semester.trim(),
        occupation: data.occupation.trim() || null,
        marital_status: data.marital_status,
        living_arrangement: data.living_arrangement,
        phone_os: data.phone_os,
        phone_usage: data.phone_usage,
        medical_health_issue: hasMedicalIssue ? data.medical_health_issue.trim() : null,
        mental_health_issue: hasMentalHealthIssue ? data.mental_health_issue.trim() : null,
      });

      if (insertError) {
        fail(insertError.message);
        return;
      }
    }

    const { error: stepError } = await supabase
      .from("profiles")
      .update({ wave_step: "k10" })
      .eq("id", user.id);

    if (stepError) {
      fail(stepError.message);
      return;
    }

    setSubmitting(false);
    router.replace("/k10" as never);
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
          Information Schedule
        </Text>
        <Text className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
          A few background details for the research record. This information is kept confidential
          and identified only by your participant code.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
      >
        <Section title="Section I — Participant Information">
          <Label text="Age (years)" />
          <TextField value={data.age} onChangeText={(v) => set("age", v)} placeholder="e.g. 21" keyboardType="numeric" />

          <Label text="Gender" />
          <ChipGroup
            value={data.gender}
            onSelect={(v) => set("gender", v)}
            options={["Male", "Female", "Other", "Prefer not to disclose"]}
          />

          <Label text="State / UT of residence" />
          <TextField value={data.state_ut} onChangeText={(v) => set("state_ut", v)} placeholder="e.g. Karnataka" />

          <Label text="Area of residence" />
          <ChipGroup
            value={data.area_of_residence}
            onSelect={(v) => set("area_of_residence", v)}
            options={["Urban", "Semi-urban", "Rural"]}
          />

          <Label text="Current status" />
          <ChipGroup
            value={data.current_status}
            onSelect={(v) => set("current_status", v)}
            options={["Undergraduate student", "Postgraduate student", "Working", "Student + working", "Other"]}
          />
        </Section>

        <Section title="Section II — Educational / Occupational Information">
          <Label text="Highest educational qualification" />
          <ChipGroup
            value={data.education_qualification}
            onSelect={(v) => set("education_qualification", v)}
            options={["Higher secondary", "Undergraduate", "Postgraduate", "Other"]}
          />

          <Label text="Current course / field of study" />
          <TextField value={data.course_field} onChangeText={(v) => set("course_field", v)} placeholder="e.g. BCA" />

          <Label text="Current year / semester" />
          <TextField value={data.year_semester} onChangeText={(v) => set("year_semester", v)} placeholder="e.g. 5th Semester" />

          <Label text="Occupation, if applicable" />
          <TextField value={data.occupation} onChangeText={(v) => set("occupation", v)} placeholder="Optional" />
        </Section>

        <Section title="Section III — Family and Living Context">
          <Label text="Marital status" />
          <ChipGroup
            value={data.marital_status}
            onSelect={(v) => set("marital_status", v)}
            options={["Single", "Married", "Other"]}
          />

          <Label text="Current living arrangement" />
          <ChipGroup
            value={data.living_arrangement}
            onSelect={(v) => set("living_arrangement", v)}
            options={["With parents", "With family members", "With spouse/partner", "With friends/roommates", "Alone", "Other"]}
          />
        </Section>

        <Section title="Section IV — Digital / Mobile Information">
          <Label text="Primary smartphone used" />
          <ChipGroup
            value={data.phone_os}
            onSelect={(v) => set("phone_os", v)}
            options={["Android", "iOS"]}
          />

          <Label text="Frequency of smartphone use" />
          <ChipGroup
            value={data.phone_usage}
            onSelect={(v) => set("phone_usage", v)}
            options={["<1 hour/day", "1–3 hours/day", "3–5 hours/day", "5–7 hours/day", ">7 hours/day"]}
          />
        </Section>

        <Section title="Section V — Medical / Psychiatric History">
          <Label text="Do you have any significant medical health issues?" />
          <YesNoToggle value={hasMedicalIssue} onChange={setHasMedicalIssue} />
          {hasMedicalIssue && (
            <View className="mt-2">
              <TextField
                value={data.medical_health_issue}
                onChangeText={(v) => set("medical_health_issue", v)}
                placeholder="Please specify"
              />
            </View>
          )}

          <Label text="Do you have any significant mental health issues?" />
          <YesNoToggle value={hasMentalHealthIssue} onChange={setHasMentalHealthIssue} />
          {hasMentalHealthIssue && (
            <View className="mt-2">
              <TextField
                value={data.mental_health_issue}
                onChangeText={(v) => set("mental_health_issue", v)}
                placeholder="Please specify"
              />
            </View>
          )}
        </Section>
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
            <Text className="text-base font-semibold text-white">Continue</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}