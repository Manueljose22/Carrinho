export type NotificationPreferences = {
  shiftReminder: boolean;
  shiftChanges: boolean;
  congregationNotices: boolean;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  shiftReminder: true,
  shiftChanges: true,
  congregationNotices: true,
};
