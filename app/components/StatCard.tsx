import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Quote, Heart } from "lucide-react-native";

import { useTheme } from "@/context/ThemeContext";
import type { Quote as QuoteType } from "@/data/quotes";

type QuoteCardProps = {
  quote: QuoteType;
};

/** Small quote-of-the-day card. (Named StatCard file per existing project layout.) */
export default function QuoteCard({ quote }: QuoteCardProps) {
  const { theme } = useTheme();
  const [liked, setLiked] = useState(false);

  return (
    <View className="flex-1 rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm shadow-slate-900/5">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-bold" style={{ color: theme.text }}>
          Daily Quote
        </Text>
        <Pressable onPress={() => setLiked((v) => !v)} hitSlop={8}>
          <Heart
            size={18}
            color={theme.secondary}
            fill={liked ? theme.secondary : "transparent"}
          />
        </Pressable>
      </View>

      <Quote size={20} color={theme.secondary} style={{ marginTop: 10, opacity: 0.6 }} />

      <Text
        className="mt-1 text-[13px] italic leading-5"
        style={{ color: theme.text }}
      >
        {quote.text}
      </Text>

      <Text className="mt-3 text-xs font-semibold" style={{ color: theme.secondary }}>
        — {quote.author}
      </Text>
    </View>
  );
}
