# EmPulse (Emotional Pulse) 👋

EmPulse is a premium mental wellness companion built with [Expo](https://expo.dev), Expo Router, TypeScript, and NativeWind. It helps people build a daily check-in habit, track their mood over time, and surface small, evidence-informed interventions when they need them.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

This project uses [file-based routing](https://docs.expo.dev/router/introduction) — screens live under `app/`.

## Project structure

- `app/(tabs)/` — the main tab screens (Home, Interventions, Insights, Profile)
- `app/checkin/` — the guided check-in flow
- `app/exercise/` — a single intervention/exercise session
- `components/` — shared UI building blocks (cards, buttons, avatar, gradients, charts)
- `constants/theme/` — light & dark color tokens
- `context/ThemeContext.tsx` — theme state, persisted locally and synced with NativeWind's `dark:` classes
- `data/` — local datasets (emotions, interventions, quotes, mood history)

## Theming

EmPulse supports light, dark, and "system" theme modes. Colors are defined once in `constants/theme/light.ts` and `constants/theme/dark.ts`, and are available via `useTheme()` from `context/ThemeContext.tsx` for anything that needs raw color values (gradients, SVG, charts), or via Tailwind's `dark:` variant for everything else.

## Roadmap

- Full 12-section conversational check-in flow (mood, stress, activity, social context, environment, physical health, sleep, thoughts, coping, medication, risk screening, reflection)
- Passive data architecture (steps, heart rate, sleep, screen time, ambient noise) — placeholders only, no implementation yet
- Clinical risk-screening safety flow
