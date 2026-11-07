/**
 * Whether the app itself runs the one-time research steps:
 *   consent -> information schedule -> K10 -> WHO-5 -> PANAS (and the
 *   scheduled WHO-5 + PANAS retests).
 *
 * The client moved these to Google Forms / paper, so the app is
 * check-in (EMA) only for now. Set this to true to bring the original
 * flow back; every one of those screens, and the scoring and scheduling
 * behind them, is still in the project. It is all-or-nothing on purpose:
 * the steps depend on each other (e.g. retest scheduling is finished by
 * the PANAS screen), so a partial mix isn't supported.
 */
export const RESEARCH_FLOW_IN_APP = false;