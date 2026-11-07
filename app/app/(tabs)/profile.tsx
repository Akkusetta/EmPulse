import { useCallback, useState } from "react";
import { View, Text, Pressable, TextInput, ActivityIndicator, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { Pencil, Check, X } from "lucide-react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useCheckIns } from "@/hooks/useCheckIns";
import { RESEARCH_FLOW_IN_APP } from "@/constants/studyFlow";
import Avatar from "@/components/Avatar";

type ProfileRow = {
  display_name: string | null;
  email: string | null;
  created_at: string;
  consent_version: string | null;
  consent_accepted_at: string | null;
  baseline_completed_at: string | null;
  next_retest_due_at: string | null;
  retest_wave: number;
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, signOut } = useAuth();
  const { currentStreak, longestStreak } = useCheckIns(user?.id);

  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("profiles")
      .select(
        "display_name, email, created_at, consent_version, consent_accepted_at, baseline_completed_at, next_retest_due_at, retest_wave",
      )
      .eq("id", user.id)
      .single();

    if (data) setProfile(data as ProfileRow);
    setLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile]),
  );

  const startEditingName = () => {
    setNameDraft(profile?.display_name || "");
    setEditingName(true);
  };

  const saveName = async () => {
    if (!user || !nameDraft.trim()) return;
    setSavingName(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: nameDraft.trim() })
      .eq("id", user.id);
    setSavingName(false);

    if (error) {
      Alert.alert("Couldn't save name", error.message);
      return;
    }

    setProfile((prev) => (prev ? { ...prev, display_name: nameDraft.trim() } : prev));
    setEditingName(false);
  };

  const confirmSignOut = () => {
    Alert.alert("Sign out?", "You'll need to log back in to use EmPulse again.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: signOut },
    ]);
  };

  if (loading && !profile) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center" style={{ backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.primary} />
      </SafeAreaView>
    );
  }

  const displayName = profile?.display_name || profile?.email?.split("@")[0] || "there";

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View className="items-center px-6 pt-6">
          <Avatar name={displayName} size={72} />

          {editingName ? (
            <View className="mt-4 w-full flex-row items-center gap-2">
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                autoFocus
                placeholder="Your name"
                placeholderTextColor={theme.textSecondary}
                className="flex-1 rounded-xl border px-4 py-2.5 text-base"
                style={{ borderColor: theme.border, color: theme.text, backgroundColor: theme.surface }}
              />
              <Pressable
                onPress={saveName}
                disabled={savingName}
                className="rounded-xl p-2.5"
                style={{ backgroundColor: theme.primary }}
              >
                {savingName ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Check size={18} color="#fff" />
                )}
              </Pressable>
              <Pressable
                onPress={() => setEditingName(false)}
                className="rounded-xl border p-2.5"
                style={{ borderColor: theme.border }}
              >
                <X size={18} color={theme.text} />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={startEditingName} className="mt-4 flex-row items-center gap-2">
              <Text className="text-2xl font-bold" style={{ color: theme.text }}>
                {displayName}
              </Text>
              <Pencil size={16} color={theme.textSecondary} />
            </Pressable>
          )}

          <Text className="mt-1 text-sm" style={{ color: theme.textSecondary }}>
            {profile?.email}
          </Text>
          <Text className="mt-1 text-xs" style={{ color: theme.textSecondary }}>
            Member since {formatDate(profile?.created_at ?? null)}
          </Text>
        </View>

        {/* Streak stats */}
        <View className="mt-8 flex-row gap-3 px-6">
          <View className="flex-1 items-center rounded-2xl border py-4" style={{ borderColor: theme.border }}>
            <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
              {currentStreak}
            </Text>
            <Text className="mt-1 text-xs" style={{ color: theme.textSecondary }}>
              Current streak
            </Text>
          </View>
          <View className="flex-1 items-center rounded-2xl border py-4" style={{ borderColor: theme.border }}>
            <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
              {longestStreak}
            </Text>
            <Text className="mt-1 text-xs" style={{ color: theme.textSecondary }}>
              Longest streak
            </Text>
          </View>
        </View>

        {/* Research status (only while the research flow runs in the app) */}
        {RESEARCH_FLOW_IN_APP && (
          <View className="mt-8 px-6">
            <Text className="mb-3 text-sm font-semibold uppercase tracking-wide" style={{ color: theme.textSecondary }}>
              Research participation
            </Text>

            <View className="rounded-2xl border p-4" style={{ borderColor: theme.border }}>
              <View className="flex-row items-center justify-between py-1.5">
                <Text className="text-sm" style={{ color: theme.textSecondary }}>Consent given</Text>
                <Text className="text-sm font-medium" style={{ color: theme.text }}>
                  {formatDate(profile?.consent_accepted_at ?? null)}
                </Text>
              </View>
              <View className="flex-row items-center justify-between py-1.5">
                <Text className="text-sm" style={{ color: theme.textSecondary }}>Baseline survey</Text>
                <Text className="text-sm font-medium" style={{ color: theme.text }}>
                  {profile?.baseline_completed_at ? formatDate(profile.baseline_completed_at) : "Not yet"}
                </Text>
              </View>
              <View className="flex-row items-center justify-between py-1.5">
                <Text className="text-sm" style={{ color: theme.textSecondary }}>Next check-in survey</Text>
                <Text className="text-sm font-medium" style={{ color: theme.text }}>
                  {profile?.next_retest_due_at ? formatDate(profile.next_retest_due_at) : "—"}
                </Text>
              </View>
            </View>
          </View>
        )}

        <Pressable
          onPress={confirmSignOut}
          className="mx-6 mt-10 items-center rounded-xl py-3.5"
          style={{ backgroundColor: theme.error }}
        >
          <Text className="text-base font-semibold text-white">Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}