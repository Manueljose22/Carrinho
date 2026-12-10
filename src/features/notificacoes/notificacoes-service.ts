import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { pushDevicesService } from '../../services/pushDevices/pushDevicesService';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined';

async function ensureAndroidNotificationChannel() {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('carrinho-general', {
    name: 'Notificações do Carrinho',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#2563EB',
  });
}

export const notificacoesService = {
  async getPermissionState(): Promise<NotificationPermissionState> {
    const permission = await Notifications.getPermissionsAsync();
    if (permission.granted) return 'granted';
    return permission.status === 'denied' ? 'denied' : 'undetermined';
  },

  async requestPermission(): Promise<NotificationPermissionState> {
    await ensureAndroidNotificationChannel();

    const current = await Notifications.getPermissionsAsync();
    const result = current.granted ? current : await Notifications.requestPermissionsAsync();
    if (result.granted) return 'granted';
    return result.status === 'denied' ? 'denied' : 'undetermined';
  },

  async getExpoPushToken(): Promise<string | null> {
    if (Platform.OS === 'web') return null;

    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId;

    if (!projectId) {
      throw new Error('Project ID do Expo EAS não encontrado na configuração da aplicação.');
    }

    const result = await Notifications.getExpoPushTokenAsync({ projectId });
    return result.data;
  },

  async registerDevice(): Promise<void> {
    await ensureAndroidNotificationChannel();
    const permission = await this.getPermissionState();
    if (permission !== 'granted') return;

    const token = await this.getExpoPushToken();
    if (token) await pushDevicesService.register(token);
  },

  async deactivateDevice(): Promise<void> {
    try {
      const token = await this.getExpoPushToken();
      if (token) await pushDevicesService.deactivate(token);
    } catch {
      // O logout deve continuar disponível mesmo sem rede ou sem token push.
    }
  },
};
