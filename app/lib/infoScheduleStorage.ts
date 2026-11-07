import { storage } from "@/lib/storage";

const DATA_KEY = "infoSchedule:data";
const CODE_KEY = "infoSchedule:participantCode";

export interface InfoScheduleData {
  age: string;
  gender: string;
  state_ut: string;
  area_of_residence: string;
  current_status: string;
  education_qualification: string;
  course_field: string;
  year_semester: string;
  occupation: string;
  marital_status: string;
  living_arrangement: string;
  phone_os: string;
  phone_usage: string;
  medical_health_issue: string; // "" = no
  mental_health_issue: string;  // "" = no
}

function generateParticipantCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars
  let code = "EMP-";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function getOrCreateParticipantCode(): string {
  const existing = storage.getString(CODE_KEY);
  if (existing) return existing;
  const code = generateParticipantCode();
  storage.set(CODE_KEY, code);
  return code;
}

export function recordLocalInfoSchedule(data: InfoScheduleData): void {
  storage.set(DATA_KEY, JSON.stringify(data));
}

export function getLocalInfoSchedule(): InfoScheduleData | null {
  const raw = storage.getString(DATA_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as InfoScheduleData;
  } catch {
    return null;
  }
}

export function hasCompletedInfoSchedule(): boolean {
  return getLocalInfoSchedule() !== null;
}