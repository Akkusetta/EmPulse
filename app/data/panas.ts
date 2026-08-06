/**
 * PANAS-SF (Positive and Negative Affect Schedule - Short Form)
 * Watson, D., Clark, L. A., & Tellegen, A. (1988). Development and
 * validation of brief measures of positive and negative affect: the
 * PANAS scales. Journal of Personality and Social Psychology, 54(6), 1063.
 */

export type PanasKey =
  | "interested"
  | "distressed"
  | "excited"
  | "upset"
  | "strong"
  | "guilty"
  | "scared"
  | "hostile"
  | "enthusiastic"
  | "proud"
  | "irritable"
  | "alert"
  | "ashamed"
  | "inspired"
  | "nervous"
  | "determined"
  | "attentive"
  | "jittery"
  | "active"
  | "afraid";

export const PANAS_ITEMS: { key: PanasKey; label: string }[] = [
  { key: "interested", label: "Interested" },
  { key: "distressed", label: "Distressed" },
  { key: "excited", label: "Excited" },
  { key: "upset", label: "Upset" },
  { key: "strong", label: "Strong" },
  { key: "guilty", label: "Guilty" },
  { key: "scared", label: "Scared" },
  { key: "hostile", label: "Hostile" },
  { key: "enthusiastic", label: "Enthusiastic" },
  { key: "proud", label: "Proud" },
  { key: "irritable", label: "Irritable" },
  { key: "alert", label: "Alert" },
  { key: "ashamed", label: "Ashamed" },
  { key: "inspired", label: "Inspired" },
  { key: "nervous", label: "Nervous" },
  { key: "determined", label: "Determined" },
  { key: "attentive", label: "Attentive" },
  { key: "jittery", label: "Jittery" },
  { key: "active", label: "Active" },
  { key: "afraid", label: "Afraid" },
];

const POSITIVE_KEYS: PanasKey[] = [
  "interested", "excited", "strong", "enthusiastic", "proud",
  "alert", "inspired", "determined", "attentive", "active",
];

const NEGATIVE_KEYS: PanasKey[] = [
  "distressed", "upset", "guilty", "scared", "hostile",
  "irritable", "ashamed", "nervous", "jittery", "afraid",
];

export const PANAS_SCALE_LABELS = [
  "Very slightly or not at all",
  "A little",
  "Moderately",
  "Quite a bit",
  "Extremely",
];

export type PanasAnswers = Record<PanasKey, number>; // each 1-5

export function scorePanas(answers: PanasAnswers) {
  const positive_score = POSITIVE_KEYS.reduce((sum, k) => sum + (answers[k] ?? 0), 0);
  const negative_score = NEGATIVE_KEYS.reduce((sum, k) => sum + (answers[k] ?? 0), 0);
  return { positive_score, negative_score };
}

export function isPanasComplete(answers: Partial<PanasAnswers>): answers is PanasAnswers {
  return PANAS_ITEMS.every((item) => {
    const v = answers[item.key];
    return typeof v === "number" && v >= 1 && v <= 5;
  });
}