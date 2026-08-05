import "react-native-url-polyfill/auto";
import { createClient, processLock } from "@supabase/supabase-js";
import type { SupportedStorage } from "@supabase/supabase-js";
import { Platform } from "react-native";

import { storage } from "@/lib/storage";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const isServer =
  Platform.OS === "web" && typeof window === "undefined";

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase env vars. Make sure EXPO_PUBLIC_SUPABASE_URL and " +
      "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY are set in .env.local, then " +
      "restart the dev server (env vars are inlined at bundle time).",
  );
}

/**
 * MMKV is synchronous, but Supabase's storage adapter interface expects
 * methods that return promises — wrapping them satisfies the interface
 * without pulling in AsyncStorage as an extra dependency.
 */
const mmkvStorageAdapter: SupportedStorage = {
  getItem(key) {
    if (isServer) {
      return Promise.resolve(null);
    }

    return Promise.resolve(storage.getString(key) ?? null);
  },

  setItem(key, value) {
    if (!isServer) {
      storage.set(key, value);
    }

    return Promise.resolve();
  },

  removeItem(key) {
    if (!isServer) {
      storage.remove(key);
    }

    return Promise.resolve();
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: mmkvStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock,
  },
});