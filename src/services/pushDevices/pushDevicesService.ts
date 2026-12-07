
import { Platform } from 'react-native';
import { getUserId, ServiceError, unwrap } from '../shared/ServiceError';
import { supabase } from '@/src/lib/supabase';





export const pushDevicesService = {
  
    async register(expoPushToken: string) {
    if (!expoPushToken.trim()) {
      throw new ServiceError('Token de notificação inválido.');
    }

    const profileId = await getUserId();

    unwrap(await supabase.from('push_devices').upsert(
        {
          profile_id: profileId,
          expo_push_token: expoPushToken,
          platform: Platform.OS === 'ios' ? 'ios' : 'android',
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'expo_push_token' }
      )
    );
  },

  // Chamar no logout, ANTES do signOut
  async deactivate(expoPushToken: string) {
    if (!expoPushToken.trim()) return;

    const profileId = await getUserId();

    unwrap(
      await supabase
        .from('push_devices')
        .update({
          is_active: false,
          updated_at: new Date().toISOString(),
        })
        .eq('expo_push_token', expoPushToken)
        .eq('profile_id', profileId)
    );
  },
};
