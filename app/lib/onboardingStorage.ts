import { storage } from "@/lib/storage";

const SEEN_KEY = "onboarding:welcomeSeen";

export function hasSeenWelcome(): boolean {
  return storage.getBoolean(SEEN_KEY) === true;
}

export function markWelcomeSeen(): void {
  storage.set(SEEN_KEY, true);
}