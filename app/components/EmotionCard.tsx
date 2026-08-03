import { Pressable, Text } from "react-native";

type EmotionCardProps = {
  name: string;
  emoji: string;
  color: string;
  selected: boolean;
  onPress: () => void;
};

export default function EmotionCard({
  name,
  emoji,
  color,
  selected,
  onPress,
}: EmotionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 m-2 rounded-3xl p-5 items-center justify-center border-2 ${
        selected
          ? "border-blue-500"
          : "border-transparent"
      }`}
      style={{
        backgroundColor: color,
        transform: [{ scale: selected ? 1.03 : 1 }],
      }}
    >
      <Text className="text-4xl">{emoji}</Text>

      <Text className="mt-3 text-base font-semibold text-slate-800">
        {name}
      </Text>
    </Pressable>
  );
}