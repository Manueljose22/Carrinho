import { invitationsService } from '../../services/invitations/invitationsService';

export type InviteValidation = {
  valid: boolean;
  congregation?: string;
  invitedBy?: string;
};

export const authService = {
  async validateInvite(code: string): Promise<InviteValidation> {
    try {
      const rows = await invitationsService.validate(code) as {
        valid: boolean;
        congregation_name?: string | null;
        invited_by_name?: string | null;
      }[];
      const result = rows[0];
      return {
        valid: Boolean(result?.valid),
        congregation: result?.congregation_name ?? undefined,
        invitedBy: result?.invited_by_name ?? undefined,
      };
    } catch {
      return { valid: false };
    }
  },

  isValidRegistration(name: string, phone: string, email: string, password: string) {
    return name.trim().length >= 3
      && /^\+?[0-9\s()-]{9,20}$/.test(phone.trim())
      && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      && password.length >= 8;
  },
};
