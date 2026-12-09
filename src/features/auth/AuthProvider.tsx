import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { authService } from '../../services/auth/authService';
import { profilesService } from '../../services/profile/profilesService';
import { notificacoesService } from '../notificacoes/notificacoes-service';
import { supabase } from '../../lib/supabase';

const profileQueryKey = (userId: string) => ['auth', 'profile', userId] as const;

type AuthContextValue = {
  session: Session | null;
  profile: Awaited<ReturnType<typeof profilesService.getMyProfile>> | null;
  isInitializing: boolean;
  isProfileLoading: boolean;
  profileError: Error | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    authService
      .getSession()
      .then((currentSession) => {
        if (mounted) setSession(currentSession);
      })
      .catch(() => {
        if (mounted) setSession(null);
      })
      .finally(() => {
        if (mounted) setIsInitializing(false);
      });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const profileQuery = useQuery({
    queryKey: profileQueryKey(session?.user.id ?? ''),
    queryFn: () => profilesService.getMyProfile(),
    enabled: Boolean(session?.user.id),
    staleTime: 5 * 60_000,
    retry: false,
  });

  useEffect(() => {
    if (!session || !profileQuery.data) return;
    void notificacoesService.registerDevice().catch((error) => {
      console.warn('Não foi possível registar o dispositivo para notificações push:', error);
    });
  }, [session?.user.id, profileQuery.data?.id]);

  return (
    <AuthContext.Provider
      value={{
        session,
        profile: profileQuery.data ?? null,
        isInitializing,
        isProfileLoading: Boolean(session) && profileQuery.isLoading,
        profileError: profileQuery.error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AppProviders.');
  }
  return context;
}

export { profileQueryKey };
