export type DailyMood = {
  day: string;
  /** 0-10 mood score, 10 = best */
  score: number;
};

// Dummy data — replace with real check-in aggregates once available.
export const WEEKLY_MOOD: DailyMood[] = [
  { day: "Mon", score: 5 },
  { day: "Tue", score: 6.5 },
  { day: "Wed", score: 6 },
  { day: "Thu", score: 7.5 },
  { day: "Fri", score: 7 },
  { day: "Sat", score: 6.8 },
  { day: "Sun", score: 9 },
];

export const STREAK_STATS = {
  currentStreak: 12,
  longestStreak: 18,
  goal: 30,
};
