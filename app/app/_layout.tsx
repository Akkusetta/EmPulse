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
import { RESEARCH_FLOW_IN_APP } from "@/constants/studyFlow";

SplashScreen.preventAutoHideAsync().catch(() => {});

// profiles.wave_step: which assessment the participant is currently on.
// null means nothing is due right now.
type WaveStep = "info" | "k10" | "who5" | "panas" | null;

/**
 * While RESEARCH_FLOW_IN_APP is false (the current setting) the app is
 * check-in only: Welcome -> Signup/Login -> the app. The research steps
 * below are skipped, not removed.
 *
 * Full research gate sequence (RESEARCH_FLOW_IN_APP = true):
 *   Welcome -> Consent -> Signup/Login
 *   -> [Information Schedule -> K10 -> WHO-5 -> PANAS] at baseline,
 *      or [WHO-5 -> PANAS] at each scheduled retest
 *   -> the rest of the app.
 * Only consent happens before an account exists; it is recorded locally
 * and synced onto the participant's profile once a session exists.
 * Everything after login is driven by profiles.wave_step.
 * Runs on every route change so it also catches sign-out mid-session and
 * a retest becoming due mid-session.
 */
function useProtectedRoute() {
  const { session, initializing } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [fetchedWaveStep, setFetchedWaveStep] = useState<WaveStep>(null);
  const [checkedStepFetched, setCheckedStepFetched] = useState(false);
  // With the research flow off there is never an assessment step due.
  const waveStep: WaveStep = RESEARCH_FLOW_IN_APP ? fetchedWaveStep : null;
  const checkedStep = !RESEARCH_FLOW_IN_APP || initializing || !session || checkedStepFetched;
  const currentSegment = segments[0] as string | undefined;

  // Sync locally-recorded consent onto the profile once a session exists.
  useEffect(() => {
    if (!RESEARCH_FLOW_IN_APP || initializing || !session) return;
    const local = getLocalConsent();
    if (!local) return;

    supabase
      .from("profiles")
      .select("consent_accepted_at")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data && !data.consent_accepted_at) {
          supabase
            .from("profiles")
            .update({ consent_version: local.version, consent_accepted_at: local.acceptedAt })
            .eq("id", session.user.id)
            .then(() => {});
        }
      });
  }, [session, initializing]);

  // Figure out which assessment step (if any) is currently due.
  useEffect(() => {
    if (!RESEARCH_FLOW_IN_APP || initializing || !session) return;

    let cancelled = false;

    const fetchStatus = async () => {
      setCheckedStepFetched(false);
      const { data, error } = await supabase
        .from("profiles")
        .select("wave_step, next_retest_due_at")
        .eq("id", session.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.warn("Assessment status check failed, defaulting to none due:", error.message);
        setFetchedWaveStep(null);
        setCheckedStepFetched(true);
        return;
      }

      let step = (data?.wave_step ?? null) as WaveStep;

      // If the current wave is fully complete (wave_step is null) but a
      // retest has become due, start the new wave at WHO-5 (the Information
      // Schedule and K10 only run at baseline) before routing.
      if (step === null && data?.next_retest_due_at && new Date(data.next_retest_due_at) <= new Date()) {
        step = "who5";
        const { error: transitionError } = await supabase
          .from("profiles")
          .update({ wave_step: "who5" })
          .eq("id", session.user.id);
        if (transitionError) {
          console.warn("Failed to start new retest wave:", transitionError.message);
          step = null;
        }
      }

      if (cancelled) return;
      setFetchedWaveStep(step);
      setCheckedStepFetched(true);
    };

    fetchStatus();
    return () => {
      cancelled = true;
    };
  }, [session, initializing, currentSegment]);

  useEffect(() => {
    if (initializing || !checkedStep) return;

    const inWelcomeGroup = currentSegment === "welcome";
    const inConsentGroup = currentSegment === "consent";
    const inAuthGroup = currentSegment === "(auth)";
    const inAssessmentGroup =
      currentSegment === "info-schedule" ||
      currentSegment === "k10" ||
      currentSegment === "who5" ||
      currentSegment === "panas";
    const inAuthCallback = currentSegment === "callback";
    const consented = !RESEARCH_FLOW_IN_APP || hasAcceptedCurrentConsent();
    const seenWelcome = hasSeenWelcome();

    if (inAuthCallback) {
      // Let app/callback.tsx finish exchanging the OAuth tokens for a
      // session before any of the gates below get a say.
      return;
    }

    const assessmentPath =
      waveStep === "info" ? "/info-schedule"
      : waveStep === "k10" ? "/k10"
      : waveStep === "who5" ? "/who5"
      : "/panas";

    // Typed routes can lag behind newly added route folders until Expo
    // regenerates .expo/types, so cast to keep a stale type file from
    // blocking the build. These are fixed, known paths.
    const goToAssessmentOrHome = () =>
      router.replace((waveStep ? assessmentPath : "/(tabs)/home") as never);

    if (!seenWelcome && !inWelcomeGroup) {
      router.replace("/welcome");
    } else if (!session && !consented && !inConsentGroup && seenWelcome) {
      router.replace("/consent");
    } else if (!session && consented && (inConsentGroup || inWelcomeGroup || !inAuthGroup)) {
      router.replace("/(auth)/login");
    } else if (session && (inWelcomeGroup || inConsentGroup || inAuthGroup)) {
      goToAssessmentOrHome();
    } else if (session && waveStep && !inAssessmentGroup) {
      router.replace(assessmentPath as never);
    } else if (session && !waveStep && inAssessmentGroup) {
      // Defensive: if all assessments are actually done but we're still on
      // one of these screens (e.g. stale navigation), send home.
      router.replace("/(tabs)/home");
    }
  }, [session, initializing, checkedStep, waveStep, currentSegment, router]);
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