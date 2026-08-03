import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";
import { useColorScheme as useNativeWindColorScheme } from "nativewind";

import { LightTheme } from "@/constants/theme/light";
import { DarkTheme } from "@/constants/theme/dark";
import { getString, setString } from "@/lib/storage";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedScheme = "light" | "dark";

interface ThemeContextType {
  /** Resolved color tokens for the active scheme — use for gradients, SVG, icon colors. */
  theme: typeof LightTheme;
  /** The user's stored preference: "light" | "dark" | "system". */
  mode: ThemeMode;
  /** The scheme actually being rendered, after resolving "system". */
  scheme: ResolvedScheme;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

const STORAGE_KEY = "@empulse_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const { setColorScheme } = useNativeWindColorScheme();

  const [mode, setModeState] = useState<ThemeMode>("system");
  const [hydrated, setHydrated] = useState(false);

  // Load saved preference once on mount.
  useEffect(() => {
    const saved = getString(STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      setModeState(saved);
    }
    setHydrated(true);
  }, []);

  const scheme: ResolvedScheme = useMemo(() => {
    if (mode === "system") {
      return systemScheme === "dark" ? "dark" : "light";
    }
    return mode;
  }, [mode, systemScheme]);

  // Keep NativeWind's `dark:` variants in sync with the resolved scheme.
  useEffect(() => {
    if (hydrated) {
      setColorScheme(scheme);
    }
  }, [scheme, hydrated, setColorScheme]);

  const theme = scheme === "dark" ? DarkTheme : LightTheme;

  function setMode(nextMode: ThemeMode) {
    setModeState(nextMode);
    setString(STORAGE_KEY, nextMode);
  }

  return (
    <ThemeContext.Provider value={{ theme, mode, scheme, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
