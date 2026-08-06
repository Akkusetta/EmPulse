/**
 * Bump CONSENT_VERSION any time the wording below changes materially.
 * Anyone who already agreed to an older version will be re-prompted,
 * and their new agreement (with the new version string) gets recorded.
 */
export const CONSENT_VERSION = "1.0";

// TODO: replace with your actual IRB-approved consent text before launch.
export const CONSENT_TITLE = "Research Participation Consent";

export const CONSENT_BODY = `You are being invited to take part in a research study using the EmPulse app.

Purpose: This study looks at emotional wellbeing patterns over time using daily check-ins and periodic questionnaires.

What you'll do: You'll complete a short questionnaire (PANAS) when you join, and again at scheduled points later on. You may also use daily mood check-ins and app features throughout the study.

Confidentiality: Your responses are stored securely and are only accessible to the research team. Data will be used for research purposes only and reported in aggregate form.

Voluntary participation: You may withdraw from the study at any time without penalty.

By tapping "I agree", you confirm that you are 18 years or older (or have guardian consent if required), have read and understood this information, and voluntarily agree to participate.`;