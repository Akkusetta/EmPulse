import { storage } from "@/lib/storage";
import { CONSENT_VERSION } from "@/constants/consent";

const VERSION_KEY = "consent:version";
const TIMESTAMP_KEY = "consent:acceptedAt";

export function hasAcceptedCurrentConsent(): boolean {
  return storage.getString(VERSION_KEY) === CONSENT_VERSION;
}

export function recordLocalConsent(): { version: string; acceptedAt: string } {
  const acceptedAt = new Date().toISOString();
  storage.set(VERSION_KEY, CONSENT_VERSION);
  storage.set(TIMESTAMP_KEY, acceptedAt);
  return { version: CONSENT_VERSION, acceptedAt };
}

export function getLocalConsent(): { version: string; acceptedAt: string } | null {
  const version = storage.getString(VERSION_KEY);
  const acceptedAt = storage.getString(TIMESTAMP_KEY);
  if (!version || !acceptedAt) return null;
  return { version, acceptedAt };
}