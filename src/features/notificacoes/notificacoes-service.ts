import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined';

export const notificacoesService = {
  async getPermissionState(): Promise<NotificationPermissionState> {
    const permission = await Notifications.getPermissionsAsync();
    if (permission.granted) return 'granted';
    return permission.status === 'denied' ? 'denied' : 'undetermined';
  },

  async requestPermission(): Promise<NotificationPermissionState> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('carrinho-general', {
        name: 'Notificações do Carrinho',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
      });
    }

    const current = await Notifications.getPermissionsAsync();
    const result = current.granted ? current : await Notifications.requestPermissionsAsync();
    if (result.granted) return 'granted';
    return result.status === 'denied' ? 'denied' : 'undetermined';
  },
};
