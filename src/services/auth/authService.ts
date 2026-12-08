import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { ServiceError } from '../shared/ServiceError';
import { supabase } from '@/src/lib/supabase';

const check = (error: { message: string; code?: string } | null) => {
  if (error) throw new ServiceError(error.message, error.code);
};

export type PublisherRegistration = {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  invitationToken: string;
};

export const authService = {
  async login(email: string, password: string): Promise<Session> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    check(error);
    if (!data.session) throw new ServiceError('Não foi possível iniciar a sessão.');
    return data.session;
  },

  async signUp(input: PublisherRegistration) {
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        emailRedirectTo: Linking.createURL('/auth/confirmacao'),
        data: {
          full_name: input.fullName.trim(),
          phone: input.phone.trim(),
          invitation_token: input.invitationToken.trim(),
          registration_role: 'publisher',
        },
      },
    });
    check(error);
    return data;
  },

  async completeEmailConfirmation(code: string) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    check(error);
    if (!data.session) throw new ServiceError('Não foi possível confirmar o endereço de e-mail.');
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
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    check(error);
  },

  async updatePassword(password: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password });
    check(error);
  },

  onAuthChange(callback: (session: Session | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
    return () => data.subscription.unsubscribe();
  },
};
