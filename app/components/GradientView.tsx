import { View, type ViewProps, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";

type GradientViewProps = ViewProps & {
  colors: [string, string, ...string[]];
  /** Gradient angle in degrees, 0 = left-to-right, 90 = top-to-bottom. Default 135 (diagonal). */
  angle?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/**
 * Fills its bounds with a linear gradient and layers `children` on top.
 * Use on a View with `borderRadius` + `overflow: hidden` for rounded gradient cards.
 */
export default function GradientView({
  colors,
  angle = 135,
  style,
  children,
  ...rest
}: GradientViewProps) {
  const rad = (angle * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;

  return (
    <View style={[{ overflow: "hidden" }, style]} {...rest}>
      <Svg
        style={{ position: "absolute", width: "100%", height: "100%" }}
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient
            id="grad"
            x1={`${x1}%`}
            y1={`${y1}%`}
            x2={`${x2}%`}
            y2={`${y2}%`}
          >
            {colors.map((c, i) => (
              <Stop
                key={c + i}
                offset={`${(i / (colors.length - 1)) * 100}%`}
                stopColor={c}
              />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#grad)" />
      </Svg>
      {children}
    </View>
  );
}
