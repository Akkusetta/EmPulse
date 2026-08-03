import Svg, { Circle, Ellipse, Path, G } from "react-native-svg";

/**
 * Small original, geometric illustrations used to add warmth to cards
 * without relying on any external/copyrighted art.
 */

export function SpiritCharacter({ size = 140 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 140 140">
      <Ellipse cx="70" cy="128" rx="38" ry="6" fill="#ffffff" opacity={0.12} />
      <Path
        d="M70 12c26 0 42 20 42 50 0 22-6 40-6 52 0 6-6 8-10 4l-6-6-8 8c-3 3-8 3-11 0l-7-7-7 7c-3 3-8 3-11 0l-6-6-6 6c-4 4-10 2-10-4 0-12-6-30-6-52 0-30 16-50 42-50z"
        fill="#ffffff"
        opacity={0.92}
      />
      <Path d="M40 58c8-6 20-6 28 0" stroke="#7C6CF0" strokeWidth={3.5} strokeLinecap="round" fill="none" />
      <Path d="M72 58c8-6 20-6 28 0" stroke="#7C6CF0" strokeWidth={3.5} strokeLinecap="round" fill="none" />
      <Circle cx="46" cy="72" r="6" fill="#F7A8C4" opacity={0.7} />
      <Circle cx="94" cy="72" r="6" fill="#F7A8C4" opacity={0.7} />
      <Path d="M58 78c4 4 8 4 12 0" stroke="#7C6CF0" strokeWidth={3} strokeLinecap="round" fill="none" />
      <G>
        <Path
          d="M70 96c-6-6-16-3-16 4 0 6 8 12 16 17 8-5 16-11 16-17 0-7-10-10-16-4z"
          fill="#FF6B8A"
        />
      </G>
    </Svg>
  );
}

export function MeditatingFigure({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      <Circle cx="48" cy="48" r="46" fill="#DCEFE1" />
      <Path
        d="M28 66c2-16 8-22 20-22s18 6 20 22"
        stroke="#2F6B4F"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="48" cy="30" r="12" fill="#3E8060" />
      <Path d="M22 68c8 6 44 6 52 0" stroke="#2F6B4F" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M30 52c-6 4-8 10-6 16" stroke="#3E8060" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M66 52c6 4 8 10 6 16" stroke="#3E8060" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Circle cx="30" cy="20" r="2.5" fill="#3E8060" opacity={0.5} />
      <Circle cx="70" cy="26" r="2" fill="#3E8060" opacity={0.5} />
      <Circle cx="66" cy="14" r="1.6" fill="#3E8060" opacity={0.5} />
    </Svg>
  );
}
