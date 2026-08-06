import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { CONSENT_TITLE, CONSENT_BODY } from "@/constants/consent";
import { recordLocalConsent } from "@/lib/consentstorage";

export default function ConsentScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  const onAgree = () => {
    recordLocalConsent();
    router.replace("/(auth)/login");
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="px-6 pt-4 pb-2">
        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
          {CONSENT_TITLE}
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
      >
        <Text className="text-sm leading-6" style={{ color: theme.text }}>
          {CONSENT_BODY}
        </Text>
      </ScrollView>

      <View
        className="border-t px-6 pb-8 pt-4"
        style={{ backgroundColor: theme.background, borderColor: theme.border }}
      >
        <Pressable
          onPress={onAgree}
          className="items-center rounded-xl py-3.5"
          style={{ backgroundColor: theme.primary }}
        >
          <Text className="text-base font-semibold text-white">I agree</Text>
        </Pressable>

        <Text className="mt-3 text-center text-xs" style={{ color: theme.textSecondary }}>
          You must agree to this to continue. You can&apos;t create an account or
          use the app without accepting.
        </Text>
      </View>
    </SafeAreaView>
  );
}