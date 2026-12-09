import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useNoticeStore, type NoticeCategory } from '../../../features/coordenador/avisos/avisos-store';

const fieldClass = 'rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100';
const categories: NoticeCategory[] = ['Geral', 'Alteração de escala', 'Importante', 'Urgente'];

export default function EditNoticeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const notices = useNoticeStore((state) => state.notices);
  const updateNotice = useNoticeStore((state) => state.updateNotice);
  const loadNotices = useNoticeStore((state) => state.loadNotices);
  const [loaded, setLoaded] = useState(false);
  const notice = notices.find((item) => item.id === id);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('Geral');
  const [message, setMessage] = useState('');
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    let active = true;
    loadNotices(true).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, [loadNotices]);

  useEffect(() => {
    if (!notice) return;
    setTitle(notice.title);
    setCategory(notice.category);
    setMessage(notice.message);
    setPinned(notice.pinned);
  }, [notice?.id]);

  const save = async () => {
    if (!id || !useNoticeStore.getState().notices.some((item) => item.id === id)) {
      Alert.alert('Aviso não encontrado', 'Este aviso já não está disponível.');
      router.back();
      return;
    }
    if (!title.trim() || !message.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o título e a mensagem do aviso.');
      return;
    }
    try {
      await updateNotice(id, { title: title.trim(), category, message: message.trim(), pinned });
    } catch (error) {
      Alert.alert('Não foi possível guardar', error instanceof Error ? error.message : 'Tente novamente.');
      return;
    }
    Alert.alert('Aviso actualizado', 'As alterações foram guardadas.', [
      { text: 'Continuar', onPress: () => router.back() },
    ]);
  };

  if (!id || (loaded && !notice)) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950 px-6">
        <Text className="text-base font-semibold text-slate-800 dark:text-slate-200">Aviso não encontrado</Text>
        <Text className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">Não foi possível localizar este aviso na lista actual.</Text>
        <Pressable onPress={() => router.back()} className="mt-4 rounded-lg bg-blue-600 px-4 py-3">
          <Text className="text-sm font-semibold text-white">Voltar</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full">
          <ArrowLeftIcon size={22} color="#0F172A" />
        </Pressable>
        <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Editar aviso</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Título *</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="Título do aviso" className={fieldClass} maxLength={90} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Categoria</Text>
        <View className="gap-2">
          {categories.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)} className={`rounded-xl border px-3.5 py-3 ${category === item ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white dark:bg-slate-900'}`}>
              <Text className={`text-sm font-semibold ${category === item ? 'text-blue-700' : 'text-slate-700 dark:text-slate-300'}`}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Mensagem *</Text>
        <TextInput value={message} onChangeText={setMessage} placeholder="Mensagem do aviso" multiline numberOfLines={6} textAlignVertical="top" className={`${fieldClass} min-h-36`} />
        <View className="mt-5 flex-row items-center justify-between rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
          <View className="mr-3 flex-1">
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">Fixar no topo</Text>
            <Text className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">O aviso aparecerá antes dos restantes no quadro dos publicadores.</Text>
          </View>
          <Switch value={pinned} onValueChange={setPinned} trackColor={{ false: '#CBD5E1', true: '#93C5FD' }} thumbColor={pinned ? '#2563EB' : '#F8FAFC'} />
        </View>
        <Pressable onPress={save} className="mt-6 min-h-12 items-center justify-center rounded-xl bg-blue-600 px-4 active:bg-blue-700">
          <Text className="text-sm font-bold text-white">Guardar alterações</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
