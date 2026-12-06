import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View } from 'react-native';

export default function Screen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50 px-5" edges={['top']}>
      <View className="flex-1 justify-center">
        <Text className="text-2xl font-extrabold text-slate-900">Perfil</Text>
        <Text className="mt-2 text-sm leading-6 text-slate-500">Aqui ficarão os dados do membro e as definições da conta.</Text>
      </View>
    </SafeAreaView>
  );
}
