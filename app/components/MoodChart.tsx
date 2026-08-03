import { View, Text } from "react-native";
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from "react-native-svg";

import { useTheme } from "@/context/ThemeContext";
import type { DailyMood } from "@/data/moodHistory";

type MoodChartProps = {
  data: DailyMood[];
  height?: number;
  width?: number;
  compact?: boolean;
};

/** Builds a smooth Catmull-Rom-esque cubic bezier path through the points. */
function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function MoodChart({ data, height = 120, width = 150, compact = false }: MoodChartProps) {
  const { theme } = useTheme();
  const paddingX = 6;
  const paddingY = 14;

  const max = 10;
  const min = 0;

  const points = data.map((d, i) => ({
    x: paddingX + (i / (data.length - 1)) * (width - paddingX * 2),
    y:
      paddingY +
      (1 - (d.score - min) / (max - min)) * (height - paddingY * 2),
  }));

  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  const lastPoint = points[points.length - 1];

  return (
    <View>
      <View className="flex-row">
        {!compact && (
          <View className="mr-1 justify-between py-1" style={{ height }}>
            <Text className="text-[10px]" style={{ color: theme.textSecondary }}>High</Text>
            <Text className="text-[10px]" style={{ color: theme.textSecondary }}>Neutral</Text>
            <Text className="text-[10px]" style={{ color: theme.textSecondary }}>Low</Text>
          </View>
        )}

        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="moodFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor={theme.secondary} stopOpacity={0.28} />
              <Stop offset="100%" stopColor={theme.secondary} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={areaPath} fill="url(#moodFill)" />
          <Path
            d={linePath}
            stroke={theme.secondary}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={lastPoint.x} cy={lastPoint.y} r={5} fill="#fff" stroke={theme.secondary} strokeWidth={3} />
        </Svg>
      </View>

      <View className={`mt-1 flex-row justify-between ${compact ? "" : "pl-6"}`}>
        {data.map((d) => (
          <Text
            key={d.day}
            style={{ color: theme.textSecondary, fontSize: compact ? 8 : 11 }}
          >
            {compact ? d.day[0] : d.day}
          </Text>
        ))}
      </View>
    </View>
  );
}
