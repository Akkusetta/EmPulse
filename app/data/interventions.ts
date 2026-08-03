export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type Intervention = {
  id: number;
  title: string;
  category: string;
  description: string;
  durationMinutes: number;
  difficulty: Difficulty;
  illustration: "meditate" | "breathe" | "journal" | "walk";
};

export const INTERVENTIONS: Intervention[] = [
  {
    id: 1,
    title: "Box Breathing",
    category: "Mindfulness",
    description:
      "A simple breathing technique to reduce stress and regain focus.",
    durationMinutes: 5,
    difficulty: "Beginner",
    illustration: "meditate",
  },
  {
    id: 2,
    title: "Body Scan",
    category: "Relaxation",
    description:
      "Release tension by slowly bringing awareness through your body.",
    durationMinutes: 8,
    difficulty: "Beginner",
    illustration: "breathe",
  },
  {
    id: 3,
    title: "Gratitude Journal",
    category: "Reflection",
    description: "Write down three things you're grateful for right now.",
    durationMinutes: 4,
    difficulty: "Beginner",
    illustration: "journal",
  },
  {
    id: 4,
    title: "Mindful Walk",
    category: "Movement",
    description: "Step outside and notice five things you can see and hear.",
    durationMinutes: 10,
    difficulty: "Intermediate",
    illustration: "walk",
  },
  {
    id: 5,
    title: "4-7-8 Breathing",
    category: "Mindfulness",
    description:
      "A calming breath pattern that helps quiet a racing mind before sleep.",
    durationMinutes: 3,
    difficulty: "Beginner",
    illustration: "breathe",
  },
];

export function getRecommendedIntervention(): Intervention {
  const index = new Date().getDate() % INTERVENTIONS.length;
  return INTERVENTIONS[index];
}
