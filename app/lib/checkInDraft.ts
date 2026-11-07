import type { DfawAnswers } from "@/data/dfaw";

/**
 * Holds the first half of a check-in (the D-FAW emotion ratings) in memory
 * while the person moves on to the second screen (WEMWBS). Nothing is saved
 * to the database until the second screen is submitted, so one check-in is
 * always one row.
 */
let dfawDraft: DfawAnswers | null = null;

export const setDfawDraft = (answers: DfawAnswers) => {
  dfawDraft = answers;
};
export const getDfawDraft = () => dfawDraft;
export const clearDfawDraft = () => {
  dfawDraft = null;
};