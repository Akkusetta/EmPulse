import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

WebBrowser.maybeCompleteAuthSession();

interface AuthContextType {
  session: Session | null;
  user: User | null;
  /** True until the initial session has been read from storage. */
  initializing: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setInitializing(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signInWithEmail: AuthContextType["signInWithEmail"] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUpWithEmail: AuthContextType["signUpWithEmail"] = async (email, password) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error: error?.message ?? null };
  };

  const signInWithGoogle: AuthContextType["signInWithGoogle"] = async () => {
    const redirectTo = Linking.createURL("callback");
    console.log("[GoogleAuth] redirectTo:", redirectTo);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, skipBrowserRedirect: true },
    });

    if (error) {
      console.log("[GoogleAuth] signInWithOAuth error:", error.message);
      return { error: error.message };
    }
    if (!data?.url) {
      console.log("[GoogleAuth] no data.url returned");
      return { error: "No OAuth URL returned from Supabase." };
    }
    console.log("[GoogleAuth] opening browser session at:", data.url);

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    console.log("[GoogleAuth] browser session result:", result.type, "url" in result ? result.url : "(no url)");

    if (result.type !== "success" || !result.url) {
      return { error: result.type === "cancel" ? null : "Google sign-in was not completed." };
    }

    const { params, errorCode } = QueryParams.getQueryParams(result.url);
    console.log("[GoogleAuth] parsed params:", Object.keys(params), "errorCode:", errorCode);
    if (errorCode) return { error: errorCode };

    const { access_token, refresh_token } = params;
    if (!access_token || !refresh_token) {
      console.log("[GoogleAuth] missing tokens in parsed params");
      return { error: "No session tokens returned from Google sign-in." };
    }

    const { error: sessionError } = await supabase.auth.setSession({
      access_token,
      refresh_token,
    });
    return { error: sessionError?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = useMemo<AuthContextType>(
    () => ({
      session,
      user: session?.user ?? null,
      initializing,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signOut,
    }),
    [session, initializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

// Minimal query-param extractor for the OAuth redirect URL (avoids pulling
// in expo-auth-session just for this one helper).
const QueryParams = {
  getQueryParams(url: string): { params: Record<string, string>; errorCode: string | null } {
    const parsed = Linking.parse(url);
    const combined: Record<string, string> = {
      ...(parsed.queryParams as Record<string, string> | undefined),
    };

    // Supabase returns tokens in the URL fragment (#access_token=...), which
    // expo-linking doesn't parse into queryParams, so extract it manually.
    const hashIndex = url.indexOf("#");
    if (hashIndex !== -1) {
      const fragment = url.slice(hashIndex + 1);
      new URLSearchParams(fragment).forEach((value, key) => {
        combined[key] = value;
      });
    }

    return {
      params: combined,
      errorCode: combined.error_description ?? combined.error ?? null,
    };
  },
};