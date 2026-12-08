import type { Session } from '@supabase/supabase-js';
import { ServiceError } from '../shared/ServiceError';
import { supabase } from '@/src/lib/supabase';

const check = (error: { message: string; code?: string } | null) => {
  if (error) {
    throw new ServiceError(error.message, error.code);
  }
};

export const authService = {
  async login(identity: string, password: string): Promise<Session> {
    const normalizedIdentity = identity.trim();
    const credentials = normalizedIdentity.includes('@')
      ? { email: normalizedIdentity, password }
      : { phone: normalizedIdentity, password };

    const { data, error } = await supabase.auth.signInWithPassword(credentials);
    check(error);

    if (!data.session) {
      throw new ServiceError('Não foi possível iniciar a sessão.');
    }

    return data.session;
  },

  async signUp(email: string, password: string): Promise<Session | null> {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    check(error);
    return data.session;
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    check(error);
  },

  async getSession(): Promise<Session | null> {
    const { data, error } = await supabase.auth.getSession();
    check(error);
    return data.session;
  },

  async resetPassword(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    check(error);
  },

  async updatePassword(password: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password });
    check(error);
  },

  onAuthChange(callback: (session: Session | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });

    return () => data.subscription.unsubscribe();
  },
};
