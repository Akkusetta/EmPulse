/**
 * WHO-5 Well-Being Index
 * World Health Organization, Regional Office for Europe (1998). Use of
 * Well-Being Measures in Primary Health Care – The DepCare Project.
 *
 * Administered at baseline and at every scheduled retest wave, alongside
 * the PANAS-SF.
 */

export const WHO5_SCALE_LABELS = [
  "At no time",
  "Some of the time",
  "Less than half of the time",
  "More than half of the time",
  "Most of the time",
  "All of the time",
]; // index 0-5 -> score 0-5

export const WHO5_ITEMS = [
  { key: "cheerful", label: "I have felt cheerful and in good spirits" },
  { key: "calm", label: "I have felt calm and relaxed" },
  { key: "active", label: "I have felt active and vigorous" },
  { key: "fresh", label: "I woke up feeling fresh and rested" },
  { key: "interested", label: "My daily life has been filled with things that interest me" },
] as const;

export const WHO5_PREAMBLE =
  "Please indicate for each of the five statements which is closest to how you have been feeling over the last two weeks.";

export type Who5Key = (typeof WHO5_ITEMS)[number]["key"];
export type Who5Answers = Record<Who5Key, number>; // each 0-5

export function isWho5Complete(answers: Partial<Who5Answers>): answers is Who5Answers {
  return WHO5_ITEMS.every((item) => {
    const v = answers[item.key];
    return typeof v === "number" && v >= 0 && v <= 5;
  });
}

export function scoreWho5(answers: Who5Answers) {
  const raw_score = WHO5_ITEMS.reduce((sum, item) => sum + answers[item.key], 0);
  const percentage_score = raw_score * 4;
  return { raw_score, percentage_score };
}