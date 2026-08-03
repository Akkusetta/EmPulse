import { View, Text, Pressable } from "react-native";
import { router, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { House, Sparkles, HeartHandshake, ChartSpline, User } from "lucide-react-native";

import { useTheme } from "@/context/ThemeContext";

type TabConfig = {
  key: string;
  label: string;
  icon: typeof House;
  /** Real tab route name, if this button switches tabs. */
  routeName?: string;
  /** Standalone push target, if this button isn't a real tab (e.g. Check-in). */
  href?: Href;
};

const TABS: TabConfig[] = [
  { key: "home", label: "Home", icon: House, routeName: "home" },
  { key: "checkin", label: "Check-in", icon: Sparkles, href: "/checkin" },
  { key: "interventions", label: "Interventions", icon: HeartHandshake, routeName: "interventions" },
  { key: "insights", label: "Insights", icon: ChartSpline, routeName: "insights" },
  { key: "profile", label: "Profile", icon: User, routeName: "profile" },
];

/**
 * Floating pill-style bottom navigation. Renders as the custom `tabBar` for
 * the (tabs) Stack. "Check-in" isn't a persistent tab screen — it pushes the
 * modal check-in flow — so it's layered in manually alongside the real routes.
 */
export default function BottomTab({ state, navigation }: BottomTabBarProps) {
  const { theme, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const activeRouteName = state.routes[state.index]?.name;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}
    >
      <View
        className="mx-5 flex-row items-center justify-between rounded-[28px] bg-white dark:bg-slate-800 px-2 py-2 shadow-lg shadow-slate-900/10"
        style={{ marginBottom: Math.max(insets.bottom, 14) }}
      >
        {TABS.map((tab) => {
          const isActive = tab.routeName ? tab.routeName === activeRouteName : false;
          const Icon = tab.icon;

          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (tab.href) {
                  router.push(tab.href);
                } else if (tab.routeName) {
                  navigation.navigate(tab.routeName);
                }
              }}
              className="flex-1 items-center justify-center rounded-3xl py-2"
              style={{
                backgroundColor: isActive
                  ? theme.primary + (scheme === "dark" ? "33" : "1A")
                  : "transparent",
              }}
            >
              <Icon
                size={20}
                color={isActive ? theme.primary : theme.textSecondary}
                fill={tab.key === "checkin" ? theme.primary : "none"}
                strokeWidth={isActive ? 2.4 : 2}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 10,
                  marginTop: 3,
                  fontWeight: isActive ? "700" : "500",
                  color: isActive ? theme.primary : theme.textSecondary,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
