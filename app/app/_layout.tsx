"use client";

import { useEffect, useState } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import "react-native-reanimated";
import "../global.css";

import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { hasAcceptedCurrentConsent, getLocalConsent } from "@/lib/consentStorage";
import { hasSeenWelcome } from "@/lib/onboardingStorage";

SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * Full gate sequence: consent (on-device, pre-auth) -> auth (login/signup)
 * -> PANAS survey (baseline or a due retest) -> the rest of the app.
 * Runs on every route change so it also catches sign-out mid-session and
 * a retest becoming due mid-session.
 */
function useProtectedRoute() {
  const { session, initializing } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [panasDue, setPanasDue] = useState(false);
  const [checkedPanasFetched, setCheckedPanasFetched] = useState(false);
  const checkedPanas = initializing || !session || checkedPanasFetched;
  const currentSegment = segments[0] as string | undefined;

  // Once a session exists, make sure their locally-recorded consent is
  // synced onto their profile row (covers both signup and Google login,
  // and is a harmless no-op if it's already synced).
  useEffect(() => {
    if (initializing || !session) return;

    const local = getLocalConsent();
    if (!local) return;

    supabase
      .from("profiles")
      .select("consent_accepted_at, consent_version")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data && !data.consent_accepted_at) {
          supabase
            .from("profiles")
            .update({
              consent_version: local.version,
              consent_accepted_at: local.acceptedAt,
            })
            .eq("id", session.user.id)
            .then(() => {});
        }
      });
  }, [session, initializing]);

  useEffect(() => {
    if (initializing || !session) {
      return;
    }

    let cancelled = false;

    const fetchPanasStatus = async () => {
      setCheckedPanasFetched(false);
      const { data, error } = await supabase
        .from("profiles")
        .select("baseline_completed_at, next_retest_due_at")
        .eq("id", session.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.warn("PANAS due-check failed, defaulting to not due:", error.message);
        setPanasDue(false);
        setCheckedPanasFetched(true);
        return;
      }

      const due =
        !data?.baseline_completed_at ||
        (!!data?.next_retest_due_at && new Date(data.next_retest_due_at) <= new Date());
      setPanasDue(due);
      setCheckedPanasFetched(true);
    };

    fetchPanasStatus();

    return () => {
      cancelled = true;
    };
  }, [session, initializing, currentSegment]);

  useEffect(() => {
    if (initializing || !checkedPanas) return;

    const inWelcomeGroup = currentSegment === "welcome";
    const inConsentGroup = currentSegment === "consent";
    const inAuthGroup = currentSegment === "(auth)";
    const inPanasGroup = currentSegment === "panas";
    const inAuthCallback = currentSegment === "callback";
    const consented = hasAcceptedCurrentConsent();
    const seenWelcome = hasSeenWelcome();

    if (inAuthCallback) {
      // Let app/auth/callback.tsx finish exchanging the OAuth tokens for a
      // session before any of the gates below get a say — otherwise this
      // effect races the callback screen and bounces the user to login
      // mid-exchange.
      return;
    }

    if (!seenWelcome && !inWelcomeGroup) {
      router.replace("/welcome");
    } else if (!session && !consented && !inConsentGroup && seenWelcome) {
      // Nobody without an account gets past consent, no matter what
      // screen they try to land on.
      router.replace("/consent");
    } else if (!session && consented && (inConsentGroup || inWelcomeGroup || !inAuthGroup)) {
      router.replace("/(auth)/login");
    } else if (session && (inWelcomeGroup || inConsentGroup || inAuthGroup)) {
      router.replace(panasDue ? "/panas" : "/(tabs)/home");
    } else if (session && panasDue && !inPanasGroup) {
      router.replace("/panas");
    }
  }, [session, initializing, checkedPanas, panasDue, currentSegment, router]);
}

function RootStack() {
  const { scheme, theme } = useTheme();
  const { initializing } = useAuth();
  useProtectedRoute();

  useEffect(() => {
    if (!initializing) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [initializing]);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="checkin" options={{ presentation: "modal" }} />
      </Stack>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootStack />
      </AuthProvider>
    </ThemeProvider>
  );
}