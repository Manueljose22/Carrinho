import { colors } from "@/src/constants/Colors";
import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { useColorScheme } from "nativewind";

export function QuickAccessCard({icon,title,subtitle,onPress}:{icon:ReactNode;title:string;subtitle:string;onPress:()=>void}) {
  const { colorScheme } = useColorScheme();
  const dark = colorScheme === 'dark';
  return <Pressable onPress={onPress} className="min-h-[116px] flex-1 rounded-2xl border p-4" style={{backgroundColor:dark?'#0F172A':colors.surface,borderColor:dark?'#334155':colors.outline}}>
    <View className="mb-3 h-10 w-10 items-center justify-center rounded-xl" style={{backgroundColor:dark?'#172554':colors.primaryContainer}}>{icon}</View>
    <Text className="text-sm font-bold" style={{color:dark?'#F1F5F9':colors.text}}>{title}</Text>
    <Text className="mt-1 text-xs" style={{color:dark?'#94A3B8':colors.secondary}}>{subtitle}</Text>
  </Pressable>;
}