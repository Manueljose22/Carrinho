import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import {
  ArrowLeftIcon, BookOpenTextIcon, CheckCircleIcon, InfoIcon, MoonIcon, ShieldCheckIcon, SunIcon, DeviceMobileIcon,
} from 'phosphor-react-native';
import { useThemePreference, type ThemePreference } from '../features/settings/theme-context';

type LegalSection = 'terms' | 'privacy' | null;

function SectionTitle({ children }: { children: string }) {
  return <Text className="text-base font-semibold text-slate-900 dark:text-white">{children}</Text>;
}

export default function AppSettingsScreen() {
  const router = useRouter();
  const { preference, setPreference, isReady } = useThemePreference();
  const [legalSection, setLegalSection] = useState<LegalSection>(null);
  const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '1.0.0';
  const build = Application.nativeBuildVersion;

  const themeOptions: { value: ThemePreference; label: string; description: string; icon: typeof SunIcon }[] = [
    { value: 'light', label: 'Claro', description: 'Usar sempre o tema claro.', icon: SunIcon },
    { value: 'dark', label: 'Escuro', description: 'Usar sempre o tema escuro.', icon: MoonIcon },
    { value: 'system', label: 'Automático', description: 'Acompanhar a aparência do dispositivo.', icon: DeviceMobileIcon },
  ];

  const selectTheme = async (value: ThemePreference) => {
    await setPreference(value);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" className="-ml-2 mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100 dark:active:bg-slate-800">
          <ArrowLeftIcon size={23} color="#64748B" />
        </Pressable>
        <Text className="text-lg font-semibold text-slate-900 dark:text-white">Definições da aplicação</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 }} showsVerticalScrollIndicator={false}>
        <View className="gap-3">
          <View className="flex-row items-center gap-2">
            <SunIcon size={21} color="#2563EB" />
            <SectionTitle>Aparência</SectionTitle>
          </View>
          <View className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {!isReady ? (
              <View className="flex-row items-center justify-center gap-2 p-5">
                <ActivityIndicator color="#2563EB" />
                <Text className="text-sm text-slate-500">A carregar preferência...</Text>
              </View>
            ) : themeOptions.map((option, index) => {
              const selected = preference === option.value;
              const Icon = option.icon;
              return (
                <View key={option.value}>
                  {index > 0 ? <View className="h-px bg-slate-200 dark:bg-slate-800" /> : null}
                  <Pressable onPress={() => void selectTheme(option.value)} accessibilityRole="radio" accessibilityState={{ checked: selected }} className="min-h-[72px] flex-row items-center justify-between px-4 py-3 active:bg-slate-50 dark:active:bg-slate-800">
                    <View className="flex-1 flex-row items-center gap-3">
                      <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950">
                        <Icon size={21} color="#2563EB" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-slate-900 dark:text-white">{option.label}</Text>
                        <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">{option.description}</Text>
                      </View>
                    </View>
                    {selected ? <CheckCircleIcon size={22} color="#2563EB" weight="fill" /> : <View className="h-[22px] w-[22px] rounded-full border-2 border-slate-300 dark:border-slate-600" />}
                  </Pressable>
                </View>
              );
            })}
          </View>
          <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">A preferência fica guardada neste dispositivo. O tema escuro será aplicado progressivamente aos ecrãs da aplicação.</Text>
        </View>

        <View className="gap-3">
          <View className="flex-row items-center gap-2">
            <InfoIcon size={21} color="#2563EB" />
            <SectionTitle>Sobre o Carrinho</SectionTitle>
          </View>
          <View className="gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
                <Text className="text-xl font-bold text-white">C</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-slate-900 dark:text-white">Carrinho</Text>
                <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">Gestão de turnos de serviço com carrinhos</Text>
              </View>
            </View>
            <View className="h-px bg-slate-200 dark:bg-slate-800" />
            <View className="flex-row justify-between">
              <Text className="text-sm text-slate-500 dark:text-slate-400">Versão</Text>
              <Text className="text-sm font-semibold text-slate-900 dark:text-white">{version}</Text>
            </View>
            {build ? (
              <View className="flex-row justify-between">
                <Text className="text-sm text-slate-500 dark:text-slate-400">Build</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">{build}</Text>
              </View>
            ) : null}
            <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">Aplicação destinada a apoiar a organização dos locais, escalas, inscrições e avisos do serviço de carrinhos da congregação.</Text>
          </View>
        </View>

        <View className="gap-3">
          <View className="flex-row items-center gap-2">
            <BookOpenTextIcon size={21} color="#2563EB" />
            <SectionTitle>Termos e privacidade</SectionTitle>
          </View>
          <View className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <Pressable onPress={() => setLegalSection(legalSection === 'terms' ? null : 'terms')} className="flex-row items-center justify-between px-4 py-4 active:bg-slate-50 dark:active:bg-slate-800">
              <View className="flex-1 flex-row items-center gap-3">
                <ShieldCheckIcon size={21} color="#2563EB" />
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">Termos de utilização</Text>
              </View>
              <Text className="text-sm font-semibold text-blue-600">{legalSection === 'terms' ? 'Fechar' : 'Consultar'}</Text>
            </Pressable>
            {legalSection === 'terms' ? (
              <View className="gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800">
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">1. Finalidade</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">O Carrinho apoia a organização dos locais e turnos de serviço, das inscrições dos participantes e dos avisos da congregação.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">2. Acesso à conta</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">O acesso é destinado a membros convidados pela congregação. Cada utilizador deve proteger as suas credenciais e não partilhar a sua conta com terceiros.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">3. Inscrições e turnos</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">Os utilizadores devem consultar os detalhes dos turnos e manter as suas inscrições actualizadas. Os coordenadores podem gerir as escalas e as inscrições para assegurar a organização do serviço.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">4. Utilização responsável</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">A aplicação deve ser utilizada para a finalidade a que se destina, com informações correctas e respeito pela privacidade dos demais membros.</Text>
                <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">Estes termos são informativos e devem ser revistos pela entidade responsável antes da publicação definitiva.</Text>
              </View>
            ) : null}
            <View className="h-px bg-slate-200 dark:bg-slate-800" />
            <Pressable onPress={() => setLegalSection(legalSection === 'privacy' ? null : 'privacy')} className="flex-row items-center justify-between px-4 py-4 active:bg-slate-50 dark:active:bg-slate-800">
              <View className="flex-1 flex-row items-center gap-3">
                <InfoIcon size={21} color="#2563EB" />
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">Política de privacidade</Text>
              </View>
              <Text className="text-sm font-semibold text-blue-600">{legalSection === 'privacy' ? 'Fechar' : 'Consultar'}</Text>
            </Pressable>
            {legalSection === 'privacy' ? (
              <View className="gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800">
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">1. Dados tratados</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">Consoante as funcionalidades utilizadas, o Carrinho trata dados de conta e perfil (como nome, endereço de e-mail e, quando fornecido, telefone), congregação associada, inscrições em turnos, confirmações de leitura de avisos e dados técnicos necessários às notificações push.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">2. Finalidade</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">Estes dados são utilizados para autenticar utilizadores, organizar escalas, apresentar participantes autorizados, gerir avisos e enviar notificações relacionadas com o serviço.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">3. Localização</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">A aplicação apresenta coordenadas e endereços dos pontos de serviço e de recolha registados pelos responsáveis. Esta funcionalidade não significa que a aplicação acompanhe continuamente a localização pessoal dos utilizadores.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">4. Acesso e partilha</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">O acesso aos dados é condicionado pela conta, congregação e permissões atribuídas. Os dados são processados através dos serviços técnicos utilizados pela aplicação, incluindo Supabase para autenticação e base de dados e Expo para notificações push.</Text>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">5. Segurança e contacto</Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">São aplicados controlos de acesso na aplicação e na base de dados. Para questões, correcções ou pedidos relacionados com os dados, o utilizador deve contactar o coordenador ou responsável pela gestão da aplicação na sua congregação.</Text>
                <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">Esta política é uma descrição inicial das funcionalidades actuais. Antes da disponibilização pública, deve ser validada e complementada com os contactos do responsável, prazos de conservação e procedimentos formais para exercício dos direitos dos titulares.</Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
