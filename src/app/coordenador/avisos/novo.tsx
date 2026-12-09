import { useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useNoticeStore } from '../../../features/coordenador/avisos/avisos-store';
import type { NoticeCategory } from '../../../features/coordenador/avisos/avisos-types';

const fieldClass = 'rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100';
const categories: NoticeCategory[] = ['Geral', 'Alteração de escala', 'Importante', 'Urgente'];

export default function NewNoticeScreen() {
  const router = useRouter();
  const createNotice = useNoticeStore((state) => state.createNotice);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('Geral');
  const [message, setMessage] = useState('');
  const [pinned, setPinned] = useState(false);

  const save = async () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o título e a mensagem do aviso.');
      return;
    }
    await createNotice({ title: title.trim(), category, message: message.trim(), pinned });
    Alert.alert('Aviso publicado', 'O aviso já está disponível no quadro dos publicadores.', [
      { text: 'Continuar', onPress: () => router.replace('/coordenador/avisos' as never) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full">
          <ArrowLeftIcon size={22} color="#0F172A" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Novo aviso</Text>
          <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Publicar no quadro da congregação</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Título *</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="Ex.: Alteração no local de serviço" className={fieldClass} maxLength={90} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Categoria</Text>
        <View className="gap-2">
          {categories.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)} className={`rounded-xl border px-3.5 py-3 ${category === item ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white dark:bg-slate-900'}`}>
              <Text className={`text-sm font-semibold ${category === item ? 'text-blue-700' : 'text-slate-700 dark:text-slate-300'}`}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Mensagem *</Text>
        <TextInput value={message} onChangeText={setMessage} placeholder="Escreva as informações que os publicadores devem receber..." multiline numberOfLines={6} textAlignVertical="top" className={`${fieldClass} min-h-36`} />
        <View className="mt-5 flex-row items-center justify-between rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
          <View className="mr-3 flex-1">
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">Fixar no topo</Text>
            <Text className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">O aviso aparecerá antes dos restantes no quadro dos publicadores.</Text>
          </View>
          <Switch value={pinned} onValueChange={setPinned} trackColor={{ false: '#CBD5E1', true: '#93C5FD' }} thumbColor={pinned ? '#2563EB' : '#F8FAFC'} />
        </View>
        <Pressable onPress={save} className="mt-6 min-h-12 items-center justify-center rounded-xl bg-blue-600 px-4 active:bg-blue-700">
          <Text className="text-sm font-bold text-white">Publicar aviso</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
