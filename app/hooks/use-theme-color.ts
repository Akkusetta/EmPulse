/**
 * Resolves a color token from the active EmPulse theme (light/dark aware).
 * Prefer `useTheme()` from `@/context/ThemeContext` directly when you need
 * more than one token — this hook exists for drop-in compatibility with
 * Expo's default template pattern of `useThemeColor({ light, dark }, 'text')`.
 */
import { useTheme } from "@/context/ThemeContext";
import { LightTheme } from "@/constants/theme/light";

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof LightTheme
) {
  const { scheme, theme } = useTheme();
  const colorFromProps = props[scheme];

  if (colorFromProps) {
    return colorFromProps;
  }
  return theme[colorName];
}
