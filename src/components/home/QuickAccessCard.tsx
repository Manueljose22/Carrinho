import { colors } from "@/src/constants/Colors";
import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";



export function QuickAccessCard({icon,title,subtitle,onPress}: {icon: ReactNode;title: string;subtitle: string;onPress: () => void;}) {
  return (
    <Pressable
      onPress={onPress}
      className="min-h-[116px] flex-1 rounded-2xl border p-4"
      style={{ backgroundColor: colors.surface, borderColor: colors.outline }}
    >
      <View className="mb-3 h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: colors.primaryContainer }}>
        {icon}
      </View>
      <Text className="text-sm font-bold" style={{ color: colors.text }}>{title}</Text>
      <Text className="mt-1 text-xs" style={{ color: colors.secondary }}>{subtitle}</Text>
    </Pressable>
  );
}