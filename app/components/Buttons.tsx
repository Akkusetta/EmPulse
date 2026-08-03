import { Pressable, Text, type PressableProps, ActivityIndicator } from "react-native";
import { useTheme } from "@/context/ThemeContext";

type ButtonProps = PressableProps & {
  label: string;
  loading?: boolean;
  icon?: React.ReactNode;
  className?: string;
};

export function PrimaryButton({ label, loading, icon, className = "", disabled, ...rest }: ButtonProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      disabled={disabled || loading}
      className={`flex-row items-center justify-center rounded-2xl py-4 px-6 active:opacity-80 ${className}`}
      style={{ backgroundColor: theme.primary, opacity: disabled ? 0.6 : 1 }}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          {icon}
          <Text className="text-center text-base font-semibold text-white ml-2">
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function SecondaryButton({ label, loading, icon, className = "", disabled, ...rest }: ButtonProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      disabled={disabled || loading}
      className={`flex-row items-center justify-center rounded-2xl py-4 px-6 bg-white dark:bg-slate-800 active:opacity-80 ${className}`}
      style={{ opacity: disabled ? 0.6 : 1 }}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={theme.primary} />
      ) : (
        <>
          {icon}
          <Text
            className="text-center text-base font-semibold ml-2"
            style={{ color: theme.primary }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
