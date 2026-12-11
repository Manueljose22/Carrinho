import { supabase } from '../../lib/supabase';

type ShiftCancellationNotificationResult = {
  sent: number;
  failed: number;
  uncertain?: number;
  recipients: number;
  devices?: number;
  message?: string;
};

export const shiftNotificationsService = {
  async notifyCancelledShift(shiftId: string): Promise<ShiftCancellationNotificationResult> {
    const { data, error } = await supabase.functions.invoke('notify-shift-cancelled', {
      body: { shiftId },
    });

    if (error) throw error;
    return data as ShiftCancellationNotificationResult;
  },
};
