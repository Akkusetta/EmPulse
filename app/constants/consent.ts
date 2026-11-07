/**
 * Bump CONSENT_VERSION any time the wording below changes materially.
 * Anyone who already agreed to an older version will be re-prompted,
 * and their new agreement (with the new version string) gets recorded.
 */
export const CONSENT_VERSION = "2.0";

export const CONSENT_TITLE =
  "Digitalised Ecological Momentary Assessment of Emotional Wellbeing among Emerging Adults";

export const CONSENT_RESEARCHER = {
  name: "Arijit Sinha",
  department: "Department of Psychology, Christ University",
  email: "arijit.sinha@psy.christuniversity.in",
  phone: "7059916317",
};

export const CONSENT_SUPERVISOR = {
  name: "Dr. Sherin P. Antony",
  designation: "Associate Professor",
  department: "Department of Psychology, Christ University",
  email: "sherin.antony@christuniversity.in",
};

export const CONSENT_BODY = `1. Invitation to Participate
You are being invited to participate in a research study titled "Digitalised Ecological Momentary Assessment of Emotional wellbeing among Emerging Adults." Before deciding whether to participate, please read the following information carefully. Participation in this study is entirely voluntary. You are encouraged to ask any questions you may have before deciding whether to participate.

2. Purpose of the Study
The purpose of this study is to understand the affective state and emotional wellbeing among emerging adults using real-time Digitalised Ecological Momentary Assessment (EMA). This approach allows emotional experiences to be assessed closer to the time at which they occur rather than relying only on retrospective recall.

The study aims to:
• Assess emotional wellbeing through repeated momentary assessments.
• Understand participants' experiences of reporting their emotions through a digital EMA platform.
• Examine changes in positive and negative affect following the intervention.
• Generate information that may contribute to the development of feasible and culturally appropriate digital psychological interventions for emerging adults in India.

3. Why Have I Been Invited?
You have been invited because you meet the eligibility requirements for this study. Participants are required to:
• Be of the specified age range for emerging adults.
• Belong to any gender.
• Be fluent in English.
• Have access to a smartphone with an active internet connection.
• Be located in India during the study period.

4. What Will Happen If I Participate?

Stage 1 — Informed Consent: You will first be provided with information about the study and asked to provide informed consent (this step).

Stage 2 — Demographic and Background Information: You will be asked to provide basic information such as age, gender, educational status, occupational/student status, marital status where applicable, living arrangement, and other relevant background and technology-related information. You will not be asked to provide unnecessary identifying information as part of the research dataset.

Stage 3 — Introduction to EMPULSE: You will be introduced to the EMPULSE mobile application, which will be used for the digitalised Ecological Momentary Assessment.

Stage 4 — Pre-Assessment: Before beginning the EMA and intervention components, you will complete a baseline assessment of positive and negative affect using the Positive and Negative Affect Schedule – Short Form (PANAS-SF) and the WHO-5 Subjective Wellbeing Scale, along with the Kessler Psychological Distress Scale (K10).

Stage 5 — Digital Ecological Momentary Assessment: You will use the EMPULSE application to complete repeated assessments of your current emotional experiences during your everyday activities, which may include pictorial representations of emotions and brief questions about your current emotional experience.

Stage 6 — Post-Assessment: After completion of the intervention period, you will again complete the WHO-5 and PANAS-SF, so that pre- and post-intervention assessments can be compared.

Stage 7 — User Experience Interview: You may be invited to a brief interview regarding your experience of using the application, which may be conducted online or by telephone.

5. Possible Risks and Discomforts
This study is not expected to involve significant physical risks. However, some inconvenience or temporary emotional discomfort may occur, including from repeated assessments (assessment fatigue) or from reflecting on your emotions.

6. Possible Benefits
There may be no direct or guaranteed personal benefit from participating. However, participation may help you become more aware of your momentary emotional experiences through repeated self-monitoring.

7. Confidentiality
All information collected will be treated as confidential. You will be assigned a unique participant identification code for research purposes, and wherever possible your research data will be identified using this code rather than your name.

8. Privacy and Digital Data
As this study involves a mobile application, information will be collected electronically, including your responses to EMA prompts and assessment questions. The research team will take appropriate measures to protect the confidentiality and security of electronically stored research information. Your personal identifying information will be kept separate from research data wherever feasible.

9. Use of the EMPULSE Application
You will receive instructions on accessing the application, responding to EMA prompts, reporting difficulties, and ending or discontinuing participation.

10. Interview and Recording
Any interview recordings, transcripts, or notes will be treated as confidential and used only for research purposes. You have the right to decline recording.

11. Voluntary Participation
Your participation is completely voluntary. You have the right to decide whether to participate, ask questions, decline participation, withdraw at any time, and stop using the application.

12. Withdrawal from the Study
You may withdraw at any point without providing a reason, by informing the researcher. No further research information will be collected from you after withdrawal.

13. Compensation
There is no financial compensation for participation unless otherwise specified in the approved research protocol.

14. Data Storage and Retention
Research information will be stored securely, accessible only to authorised members of the research team, with identifying information stored separately from research data wherever possible. Data will be retained per institutional and ethical guidelines, then securely disposed of.

15. Questions or Concerns
Principal Researcher: ${CONSENT_RESEARCHER.name}, ${CONSENT_RESEARCHER.department}. Email: ${CONSENT_RESEARCHER.email}. Phone: ${CONSENT_RESEARCHER.phone}.
Research Supervisor: ${CONSENT_SUPERVISOR.name}, ${CONSENT_SUPERVISOR.designation}, ${CONSENT_SUPERVISOR.department}. Email: ${CONSENT_SUPERVISOR.email}.

PARTICIPANT CONSENT DECLARATION
By tapping "I agree" below, you confirm that you have read and understood the information above, that your participation is voluntary, that you may withdraw at any time without penalty, that your information will be kept confidential and identified using a participant code, and that you freely and voluntarily agree to participate in this research study.`;