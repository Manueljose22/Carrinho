import { colors } from "@/src/constants/Colors";
import { ArrowRightIcon } from "phosphor-react-native";
import { Pressable, Text, View } from "react-native";






export function SectionHeading({ title, action, onPress, }: { title: string; action?: string; onPress?: () => void; }) {
    return (
        <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-base font-bold" style={{ color: colors.text }}>
                {title}
            </Text>
            {action ? (
                <Pressable onPress={onPress} className="flex-row items-center">
                    <Text className="mr-1 text-sm font-semibold" style={{ color: colors.primary }}>
                        {action}
                    </Text>
                    {/* <ArrowRightIcon size={15} color={colors.primary} weight="bold" /> */}
                </Pressable>
            ) : null}
        </View>
    );
}