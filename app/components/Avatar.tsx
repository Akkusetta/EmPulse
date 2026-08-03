import { View, Text, Image } from "react-native";
import { useTheme } from "@/context/ThemeContext";

type AvatarProps = {
  name: string;
  imageUri?: string;
  size?: number;
};

export default function Avatar({ name, imageUri, size = 44 }: AvatarProps) {
  const { theme } = useTheme();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (imageUri) {
    return (
      <Image
        source={{ uri: imageUri }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: theme.secondary + "26",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ color: theme.secondary, fontSize: size * 0.38 }}
        className="font-bold"
      >
        {initials || "🙂"}
      </Text>
    </View>
  );
}
