/**
 * Kessler Psychological Distress Scale (K10)
 * Kessler, R. C., Andrews, G., Colpe, L. J., Hiripi, E., Mroczek, D. K.,
 * Normand, S.-L. T., Walters, E. E., & Zaslavsky, A. M. (2002). Short
 * screening scales to monitor population prevalences and trends in
 * non-specific psychological distress. Psychological Medicine, 32(6),
 * 959–976.
 *
 * Administered once, at baseline only.
 */

export const K10_SCALE_LABELS = [
  "None of the time",
  "A little of the time",
  "Some of the time",
  "Most of the time",
  "All of the time",
];

export const K10_ITEMS = [
  { key: "tired", label: "In the past 4 weeks, about how often did you feel tired out for no good reason?" },
  { key: "nervous", label: "In the past 4 weeks, about how often did you feel nervous?" },
  { key: "nothing_calm", label: "In the past 4 weeks, about how often did you feel so nervous that nothing could calm you down?" },
  { key: "hopeless", label: "In the past 4 weeks, about how often did you feel hopeless?" },
  { key: "restless", label: "In the past 4 weeks, about how often did you feel restless or fidgety?" },
  { key: "cant_sit_still", label: "In the past 4 weeks, about how often did you feel so restless you could not sit still?" },
  { key: "depressed", label: "In the past 4 weeks, about how often did you feel depressed?" },
  { key: "effort", label: "In the past 4 weeks, about how often did you feel that everything was an effort?" },
  { key: "sad", label: "In the past 4 weeks, about how often did you feel so sad that nothing could cheer you up?" },
  { key: "worthless", label: "In the past 4 weeks, about how often did you feel worthless?" },
] as const;

export type K10Key = (typeof K10_ITEMS)[number]["key"];
export type K10Answers = Record<K10Key, number>; // each 1-5

export function isK10Complete(answers: Partial<K10Answers>): answers is K10Answers {
  return K10_ITEMS.every((item) => {
    const v = answers[item.key];
    return typeof v === "number" && v >= 1 && v <= 5;
  });
}

export function scoreK10(a: K10Answers) {
  const depression_score = a.tired + a.hopeless + a.depressed + a.effort + a.sad + a.worthless;
  const anxiety_score = a.nervous + a.nothing_calm + a.restless + a.cant_sit_still;
  const nervous_score = a.nervous + a.nothing_calm;
  const agitation_score = a.restless + a.cant_sit_still;
  const fatigue_score = a.tired + a.effort;
  const negative_affect_score = a.hopeless + a.depressed + a.sad + a.worthless;
  const total_score = K10_ITEMS.reduce((sum, item) => sum + a[item.key], 0);

  return {
    depression_score,
    anxiety_score,
    nervous_score,
    agitation_score,
    fatigue_score,
    negative_affect_score,
    total_score,
  };
}