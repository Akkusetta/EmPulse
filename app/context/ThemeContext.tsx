import React, {
  createContext,
  useContext,
  useMemo,
  ReactNode,
} from "react";
import { useColorScheme } from "react-native";

import { LightTheme } from "@/constants/theme/light";
import { DarkTheme } from "@/constants/theme/dark";

type Scheme = "light" | "dark";
type Theme = typeof LightTheme;

interface ThemeContextType {
  scheme: Scheme;
  theme: Theme;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const deviceScheme = useColorScheme();
  const scheme: Scheme = deviceScheme === "dark" ? "dark" : "light";

  const value = useMemo<ThemeContextType>(
    () => ({
      scheme,
      theme: scheme === "dark" ? DarkTheme : LightTheme,
    }),
    [scheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}