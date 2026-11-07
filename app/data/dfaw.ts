/**
 * Daniels Five-factor measure of Affective Well-being (D-FAW), 10-item
 * short form.
 *
 * Source: Russell, E., & Daniels, K. Measuring affective well-being at work
 * using short-form scales: Implications for affective structures and
 * participant instructions. Human Relations (online-only data supplement).
 *
 * Each adjective is rated 1 (not at all) to 6 (very much) for how the person
 * feels right now. The published instruction says it "can be amended
 * according to time frame and context".
 *
 * The five bipolar pairs (factors) are:
 *   AC Anxiety–Comfort      : Anxious / At ease
 *   AP Angry–Placid         : Annoyed / Calm
 *   DP Depression–Pleasure  : Gloomy / Happy
 *   TV Tiredness–Vigor      : Tired / Active
 *   BE Bored–Enthusiastic   : Bored / Motivated
 *
 * Items are listed in the order they appear in the paper's 30-item form.
 */

export const DFAW_INSTRUCTION =
  "Please indicate how you feel right now, that is, at the present moment.";

export const DFAW_SCALE_MIN = 1;
export const DFAW_SCALE_MAX = 6;
export const DFAW_SCALE_VALUES = [1, 2, 3, 4, 5, 6];
export const DFAW_SCALE_LOW_LABEL = "Not at all";
export const DFAW_SCALE_HIGH_LABEL = "Very much";

export type DfawFactor = "AC" | "AP" | "DP" | "TV" | "BE";

export const DFAW_ITEMS = [
  { key: "anxious", label: "Anxious", factor: "AC", negative: true },
  { key: "calm", label: "Calm", factor: "AP", negative: false },
  { key: "gloomy", label: "Gloomy", factor: "DP", negative: true },
  { key: "happy", label: "Happy", factor: "DP", negative: false },
  { key: "bored", label: "Bored", factor: "BE", negative: true },
  { key: "motivated", label: "Motivated", factor: "BE", negative: false },
  { key: "tired", label: "Tired", factor: "TV", negative: true },
  { key: "active", label: "Active", factor: "TV", negative: false },
  { key: "annoyed", label: "Annoyed", factor: "AP", negative: true },
  { key: "at_ease", label: "At ease", factor: "AC", negative: false },
] as const;

export type DfawKey = (typeof DFAW_ITEMS)[number]["key"];
export type DfawAnswers = Record<DfawKey, number>; // each 1–6, as the person answered

export function isDfawComplete(answers: Partial<DfawAnswers>): answers is DfawAnswers {
  return DFAW_ITEMS.every((item) => {
    const v = answers[item.key];
    return typeof v === "number" && v >= DFAW_SCALE_MIN && v <= DFAW_SCALE_MAX;
  });
}

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const round2 = (x: number) => Math.round(x * 100) / 100;

/**
 * Scores are in the positive direction, as the paper's Table 2 describes
 * ("a high score indicates positive well-being"): the five negatively
 * worded items (Anxious, Annoyed, Gloomy, Tired, Bored) are reverse-scored
 * (7 − answer) before averaging. Each factor is the mean of its two items;
 * `overall` is the mean of all ten.
 *
 * The paper's other tables mix score directions, so the raw 1–6 answers are
 * always stored too and any other convention can be recomputed from them.
 *
 * `display_score` is an app-level 1–10 rescaling of `overall`, used only by
 * the weekly mood chart.
 */
export function scoreDfaw(answers: DfawAnswers) {
  const positive = (item: (typeof DFAW_ITEMS)[number]) =>
    item.negative ? DFAW_SCALE_MIN + DFAW_SCALE_MAX - answers[item.key] : answers[item.key];

  const factor = (f: DfawFactor) =>
    round2(mean(DFAW_ITEMS.filter((i) => i.factor === f).map(positive)));

  const overall = round2(mean(DFAW_ITEMS.map(positive)));
  const display_score = round2(1 + ((overall - DFAW_SCALE_MIN) * 9) / (DFAW_SCALE_MAX - DFAW_SCALE_MIN));

  return {
    ac: factor("AC"),
    ap: factor("AP"),
    dp: factor("DP"),
    tv: factor("TV"),
    be: factor("BE"),
    overall,
    display_score,
  };
}