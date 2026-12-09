import { Platform } from 'react-native';
import { getUserId, ServiceError } from '../shared/ServiceError';
import { supabase } from '@/src/lib/supabase';

export const pushDevicesService = {
  async register(expoPushToken: string): Promise<void> {
    if (!expoPushToken.trim()) {
      throw new ServiceError('Token de notificação inválido.');
    }

    const profileId = await getUserId();
    const { error } = await supabase.from('push_devices').upsert(
      {
        profile_id: profileId,
        expo_push_token: expoPushToken,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'expo_push_token' },
    );

    if (error) throw new ServiceError(error.message, error.code);
  },

  // Chamar no logout, antes do signOut.
  async deactivate(expoPushToken: string): Promise<void> {
    if (!expoPushToken.trim()) return;

    const profileId = await getUserId();
    const { error } = await supabase
      .from('push_devices')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('expo_push_token', expoPushToken)
      .eq('profile_id', profileId);

    if (error) throw new ServiceError(error.message, error.code);
  },
};
