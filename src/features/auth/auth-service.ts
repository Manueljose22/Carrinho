export type InviteValidation = {
  valid: boolean;
  congregation?: string;
  invitedBy?: string;
};

const DEMO_INVITE_CODE = 'MAIANGA-4829';

/**
 * Validação temporária para demonstração da interface.
 * A validação real deverá ser feita pela API quando o backend estiver disponível.
 */
export const authService = {
  validateInvite(code: string): InviteValidation {
    if (code.trim().toUpperCase() === DEMO_INVITE_CODE) {
      return {
        valid: true,
        congregation: 'Congregação Maianga',
        invitedBy: 'Mateus Domingos',
      };
    }

    return { valid: false };
  },

  isValidRegistration(name: string, phone: string, password: string) {
    return name.trim().length >= 3 && phone.trim().length >= 9 && password.length >= 8;
  },
};
