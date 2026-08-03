import { View, type ViewProps } from "react-native";

type CardProps = ViewProps & {
  children?: React.ReactNode;
  className?: string;
};

/**
 * Base surface card: white in light mode, elevated slate in dark mode,
 * soft rounded corners and a subtle shadow. Compose with extra `className`
 * for spacing overrides.
 */
export default function Card({ children, className = "", style, ...rest }: CardProps) {
  return (
    <View
      className={`rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm shadow-slate-900/5 ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </View>
  );
}
