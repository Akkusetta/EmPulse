/**
 * Warwick-Edinburgh Mental Well-being Scale (WEMWBS), 14 items.
 *
 * Wording, response options and the copyright notice below are exactly as in
 * the PDF supplied for this project. The scale is copyrighted: it is not
 * ours to reword (including changing the "last 2 weeks" time frame), so any
 * change to the wording needs permission from the copyright holders.
 */

export const WEMWBS_TITLE = "The Warwick-Edinburgh Mental Well-being Scale (WEMWBS)";

export const WEMWBS_INSTRUCTION =
  "Below are some statements about feelings and thoughts. Please tick the box that best describes your experience of each over the last 2 weeks";

export const WEMWBS_COPYRIGHT =
  "Warwick Edinburgh Mental Well-Being Scale (WEMWBS) © NHS Health Scotland, University of Warwick and University of Edinburgh, 2006, all rights reserved.";

// index 0..4 -> score 1..5
export const WEMWBS_SCALE_LABELS = [
  "None of the time",
  "Rarely",
  "Some of the time",
  "Often",
  "All of the time",
];

export const WEMWBS_ITEMS = [
  { key: "item_1", label: "I’ve been feeling optimistic about the future" },
  { key: "item_2", label: "I’ve been feeling useful" },
  { key: "item_3", label: "I’ve been feeling relaxed" },
  { key: "item_4", label: "I’ve been feeling interested in other people" },
  { key: "item_5", label: "I’ve had energy to spare" },
  { key: "item_6", label: "I’ve been dealing with problems well" },
  { key: "item_7", label: "I’ve been thinking clearly" },
  { key: "item_8", label: "I’ve been feeling good about myself" },
  { key: "item_9", label: "I’ve been feeling close to other people" },
  { key: "item_10", label: "I’ve been feeling confident" },
  { key: "item_11", label: "I’ve been able to make up my own mind about things" },
  { key: "item_12", label: "I’ve been feeling loved" },
  { key: "item_13", label: "I’ve been interested in new things" },
  { key: "item_14", label: "I’ve been feeling cheerful" },
] as const;

export type WemwbsKey = (typeof WEMWBS_ITEMS)[number]["key"];
export type WemwbsAnswers = Record<WemwbsKey, number>; // each 1–5

export function isWemwbsComplete(answers: Partial<WemwbsAnswers>): answers is WemwbsAnswers {
  return WEMWBS_ITEMS.every((item) => {
    const v = answers[item.key];
    return typeof v === "number" && v >= 1 && v <= 5;
  });
}

/**
 * Total = sum of the 14 item scores (range 14–70). Summing is the standard
 * WEMWBS scoring; the supplied PDF does not state the scoring rule.
 */
export function scoreWemwbs(answers: WemwbsAnswers) {
  return { total: WEMWBS_ITEMS.reduce((sum, item) => sum + answers[item.key], 0) };
}