import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import Storage from 'expo-sqlite/kv-store';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from './notificacoes-types';
import {
  notificacoesService,
  type NotificationPermissionState,
} from './notificacoes-service';

type NotificationStore = {
  preferences: NotificationPreferences;
  permission: NotificationPermissionState;
  permissionLoading: boolean;
  setPreference: (key: keyof NotificationPreferences, value: boolean) => void;
  refreshPermission: () => Promise<void>;
  requestPermission: () => Promise<void>;
};

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set) => ({
      preferences: { ...DEFAULT_NOTIFICATION_PREFERENCES },
      permission: 'undetermined',
      permissionLoading: false,

      setPreference: (key, value) => set((state) => ({
        preferences: { ...state.preferences, [key]: value },
      })),

      refreshPermission: async () => {
        try {
          const permission = await notificacoesService.getPermissionState();
          set({ permission });
          if (permission === 'granted') {
            await notificacoesService.registerDevice();
          }
        } catch {
          set({ permission: 'undetermined' });
        }
      },

      requestPermission: async () => {
        set({ permissionLoading: true });
        try {
          const permission = await notificacoesService.requestPermission();
          set({ permission });
          if (permission === 'granted') {
            await notificacoesService.registerDevice();
          }
        } finally {
          set({ permissionLoading: false });
        }
      },
    }),
    {
      name: 'carrinho-notification-preferences',
      storage: createJSONStorage(() => Storage),
      partialize: (state) => ({ preferences: state.preferences }),
    },
  ),
);
