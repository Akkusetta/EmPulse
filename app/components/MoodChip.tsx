import { useEffect } from "react";
import { Pressable, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type MoodChipProps = {
  name: string;
  emoji: string;
  color: string;
  selected: boolean;
  onPress: () => void;
};

export default function MoodChip({ name, emoji, color, selected, onPress }: MoodChipProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(selected ? 1.08 : 1, { damping: 10, stiffness: 180 });
  }, [selected, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPress={onPress} className="mr-4 items-center" style={{ width: 68 }}>
      <Animated.View
        style={[
          {
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: color,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: selected ? 2.5 : 0,
            borderColor: "#5B7FFF",
          },
          animatedStyle,
        ]}
      >
        <Text style={{ fontSize: 28 }}>{emoji}</Text>
      </Animated.View>
      <Text
        numberOfLines={1}
        className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-200"
      >
        {name}
      </Text>
    </Pressable>
  );
}
