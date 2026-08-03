import { createMMKV } from "react-native-mmkv";

/**
 * Single shared MMKV instance for lightweight local persistence
 * (theme preference, onboarding flags, cached check-in drafts, etc).
 * MMKV is synchronous, so reads never need a loading state.
 *
 * Uses react-native-mmkv v4's `createMMKV` factory (the `MMKV` class from
 * older versions was replaced by a Nitro-module-backed factory function).
 */
export const storage = createMMKV({ id: "empulse-storage" });

export function getString(key: string): string | undefined {
  return storage.getString(key);
}

export function setString(key: string, value: string): void {
  storage.set(key, value);
}

export function getBoolean(key: string): boolean | undefined {
  return storage.getBoolean(key);
}

export function setBoolean(key: string, value: boolean): void {
  storage.set(key, value);
}

export function remove(key: string): void {
  storage.remove(key);
}
