import { useCallback, useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import type { DailyMood } from "@/data/moodHistory";

export type CheckIn = {
  id: string;
  emotion_id: number | null; // null for check-ins made with the D-FAW / WEMWBS screens
  emotion_name: string | null;
  score: number;
  note: string | null;
  created_at: string;
};

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(d: Date) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD, local-agnostic enough for daily grouping
}

/**
 * Streak = consecutive days (ending today or yesterday) with at least one
 * check-in. If today has no check-in yet, the streak still counts up to
 * yesterday (so it doesn't zero out the moment the clock rolls over).
 */
function computeStreaks(checkInDateKeys: Set<string>) {
  let currentStreak = 0;
  const today = new Date();
  const cursor = new Date(today);

  // If today isn't checked in yet, start counting from yesterday instead —
  // otherwise a same-day streak would incorrectly show 0.
  if (!checkInDateKeys.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (checkInDateKeys.has(dateKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Longest streak: scan all known dates for the longest consecutive run.
  const sortedDates = Array.from(checkInDateKeys).sort();
  let longestStreak = 0;
  let run = 0;
  let prev: Date | null = null;

  for (const key of sortedDates) {
    const d = new Date(key + "T00:00:00Z");
    if (prev) {
      const diffDays = Math.round((d.getTime() - prev.getTime()) / 86400000);
      run = diffDays === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    longestStreak = Math.max(longestStreak, run);
    prev = d;
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}

function buildWeeklyMood(checkIns: CheckIn[]): DailyMood[] {
  const today = new Date();
  const days: DailyMood[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = dateKey(d);

    const dayCheckIns = checkIns.filter((c) => c.created_at.slice(0, 10) === key);
    const avgScore =
      dayCheckIns.length > 0
        ? dayCheckIns.reduce((sum, c) => sum + c.score, 0) / dayCheckIns.length
        : 0;

    days.push({ day: DAY_LABELS[d.getDay()], score: avgScore });
  }

  return days;
}

export function useCheckIns(userId: string | undefined) {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) {
      setCheckIns([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    // 60 days is plenty for both the weekly chart and a realistic streak.
    const since = new Date();
    since.setDate(since.getDate() - 60);

    const { data, error } = await supabase
      .from("check_ins")
      .select("id, emotion_id, emotion_name, score, note, created_at")
      .eq("user_id", userId)
      .gte("created_at", since.toISOString())
      .order("created_at", { ascending: false });

    if (!error && data) setCheckIns(data as CheckIn[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let ignore = false;

    (async () => {
      if (!userId) {
        if (!ignore) {
          setCheckIns([]);
          setLoading(false);
        }
        return;
      }

      if (!ignore) setLoading(true);

      const since = new Date();
      since.setDate(since.getDate() - 60);

      const { data, error } = await supabase
        .from("check_ins")
        .select("id, emotion_id, emotion_name, score, note, created_at")
        .eq("user_id", userId)
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false });

      if (ignore) return;
      if (!error && data) setCheckIns(data as CheckIn[]);
      setLoading(false);
    })();

    return () => {
      ignore = true;
    };
  }, [userId]);

  const dateKeys = new Set(checkIns.map((c) => c.created_at.slice(0, 10)));
  const { currentStreak, longestStreak } = computeStreaks(dateKeys);
  const weeklyMood = buildWeeklyMood(checkIns);
  const hasCheckedInToday = dateKeys.has(dateKey(new Date()));
  const latestCheckIn = checkIns[0] ?? null;

  return {
    checkIns,
    loading,
    refresh,
    currentStreak,
    longestStreak,
    weeklyMood,
    hasCheckedInToday,
    latestCheckIn,
  };
}