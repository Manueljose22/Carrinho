import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import {
  ArrowLeftIcon, BookOpenTextIcon, InfoIcon, ShieldCheckIcon,
} from 'phosphor-react-native';

type LegalSection = 'terms' | 'privacy' | null;

function SectionTitle({ children }: { children: string }) {
  return <Text className="text-base font-semibold text-slate-900">{children}</Text>;
}

export default function AppSettingsScreen() {
  const router = useRouter();
  const [legalSection, setLegalSection] = useState<LegalSection>(null);
  const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '1.0.0';
  const build = Application.nativeBuildVersion;



  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3">
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" className="-ml-2 mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100">
          <ArrowLeftIcon size={23} color="#64748B" />
        </Pressable>
        <Text className="text-lg font-semibold text-slate-900">Definições da aplicação</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 }} showsVerticalScrollIndicator={false}>
        <View className="gap-3">
          <View className="flex-row items-center gap-2">
            <InfoIcon size={21} color="#2563EB" />
            <SectionTitle>Sobre o Carrinho</SectionTitle>
          </View>
          <View className="gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
                <Text className="text-xl font-bold text-white">C</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-slate-900">Carrinho</Text>
                <Text className="mt-1 text-xs text-slate-500">Gestão de turnos de serviço com carrinhos</Text>
              </View>
            </View>
            <View className="h-px bg-slate-200" />
            <View className="flex-row justify-between">
              <Text className="text-sm text-slate-500">Versão</Text>
              <Text className="text-sm font-semibold text-slate-900">{version}</Text>
            </View>
            {build ? (
              <View className="flex-row justify-between">
                <Text className="text-sm text-slate-500">Build</Text>
                <Text className="text-sm font-semibold text-slate-900">{build}</Text>
              </View>
            ) : null}
            <Text className="text-xs leading-5 text-slate-500">Aplicação destinada a apoiar a organização dos locais, escalas, inscrições e avisos do serviço de carrinhos da congregação.</Text>
          </View>
        </View>

        <View className="gap-3">
          <View className="flex-row items-center gap-2">
            <BookOpenTextIcon size={21} color="#2563EB" />
            <SectionTitle>Termos e privacidade</SectionTitle>
          </View>
          <View className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <Pressable onPress={() => setLegalSection(legalSection === 'terms' ? null : 'terms')} className="flex-row items-center justify-between px-4 py-4 active:bg-slate-50">
              <View className="flex-1 flex-row items-center gap-3">
                <ShieldCheckIcon size={21} color="#2563EB" />
                <Text className="text-sm font-semibold text-slate-900">Termos de utilização</Text>
              </View>
              <Text className="text-sm font-semibold text-blue-600">{legalSection === 'terms' ? 'Fechar' : 'Consultar'}</Text>
            </Pressable>
            {legalSection === 'terms' ? (
              <View className="gap-3 border-t border-slate-200 px-4 py-4">
                <Text className="text-sm font-semibold text-slate-900">1. Finalidade</Text>
                <Text className="text-sm leading-5 text-slate-600">O Carrinho apoia a organização dos locais e turnos de serviço, das inscrições dos participantes e dos avisos da congregação.</Text>
                <Text className="text-sm font-semibold text-slate-900">2. Acesso à conta</Text>
                <Text className="text-sm leading-5 text-slate-600">O acesso é destinado a membros convidados pela congregação. Cada utilizador deve proteger as suas credenciais e não partilhar a sua conta com terceiros.</Text>
                <Text className="text-sm font-semibold text-slate-900">3. Inscrições e turnos</Text>
                <Text className="text-sm leading-5 text-slate-600">Os utilizadores devem consultar os detalhes dos turnos e manter as suas inscrições actualizadas. Os coordenadores podem gerir as escalas e as inscrições para assegurar a organização do serviço.</Text>
                <Text className="text-sm font-semibold text-slate-900">4. Utilização responsável</Text>
                <Text className="text-sm leading-5 text-slate-600">A aplicação deve ser utilizada para a finalidade a que se destina, com informações correctas e respeito pela privacidade dos demais membros.</Text>
                <Text className="text-xs leading-5 text-slate-500">Estes termos são informativos e devem ser revistos pela entidade responsável antes da publicação definitiva.</Text>
              </View>
            ) : null}
            <View className="h-px bg-slate-200" />
            <Pressable onPress={() => setLegalSection(legalSection === 'privacy' ? null : 'privacy')} className="flex-row items-center justify-between px-4 py-4 active:bg-slate-50">
              <View className="flex-1 flex-row items-center gap-3">
                <InfoIcon size={21} color="#2563EB" />
                <Text className="text-sm font-semibold text-slate-900">Política de privacidade</Text>
              </View>
              <Text className="text-sm font-semibold text-blue-600">{legalSection === 'privacy' ? 'Fechar' : 'Consultar'}</Text>
            </Pressable>
            {legalSection === 'privacy' ? (
              <View className="gap-3 border-t border-slate-200 px-4 py-4">
                <Text className="text-sm font-semibold text-slate-900">1. Dados tratados</Text>
                <Text className="text-sm leading-5 text-slate-600">Consoante as funcionalidades utilizadas, o Carrinho trata dados de conta e perfil (como nome, endereço de e-mail e, quando fornecido, telefone), congregação associada, inscrições em turnos, confirmações de leitura de avisos e dados técnicos necessários às notificações push.</Text>
                <Text className="text-sm font-semibold text-slate-900">2. Finalidade</Text>
                <Text className="text-sm leading-5 text-slate-600">Estes dados são utilizados para autenticar utilizadores, organizar escalas, apresentar participantes autorizados, gerir avisos e enviar notificações relacionadas com o serviço.</Text>
                <Text className="text-sm font-semibold text-slate-900">3. Localização</Text>
                <Text className="text-sm leading-5 text-slate-600">A aplicação apresenta coordenadas e endereços dos pontos de serviço e de recolha registados pelos responsáveis. Esta funcionalidade não significa que a aplicação acompanhe continuamente a localização pessoal dos utilizadores.</Text>
                <Text className="text-sm font-semibold text-slate-900">4. Acesso e partilha</Text>
                <Text className="text-sm leading-5 text-slate-600">O acesso aos dados é condicionado pela conta, congregação e permissões atribuídas. Os dados são processados através dos serviços técnicos utilizados pela aplicação, incluindo Supabase para autenticação e base de dados e Expo para notificações push.</Text>
                <Text className="text-sm font-semibold text-slate-900">5. Segurança e contacto</Text>
                <Text className="text-sm leading-5 text-slate-600">São aplicados controlos de acesso na aplicação e na base de dados. Para questões, correcções ou pedidos relacionados com os dados, o utilizador deve contactar o coordenador ou responsável pela gestão da aplicação na sua congregação.</Text>
                <Text className="text-xs leading-5 text-slate-500">Esta política é uma descrição inicial das funcionalidades actuais. Antes da disponibilização pública, deve ser validada e complementada com os contactos do responsável, prazos de conservação e procedimentos formais para exercício dos direitos dos titulares.</Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
