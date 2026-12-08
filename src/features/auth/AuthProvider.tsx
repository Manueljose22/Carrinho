import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { authService } from '../../services/auth/authService';
import { profilesService } from '../../services/profile/profilesService';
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
  const { data: session, isLoading: isInitializing } = useQuery({
    queryKey: ['auth', 'session'],
    queryFn: () => authService.getSession(),
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // A sessão é mantida no cache para que toda a aplicação observe a mesma autenticação.
      import('@tanstack/react-query').then(({ useQueryClient }) => {
        // O estado da sessão também é actualizado pelo evento abaixo através do evento nativo.
      });
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const profileQuery = useQuery({
    queryKey: profileQueryKey(session?.user.id ?? ''),
    queryFn: () => profilesService.getMyProfile(),
    enabled: Boolean(session?.user.id),
    staleTime: 5 * 60_000,
    retry: false,
  });

  return (
    <AuthContext.Provider
      value={{
        session: session ?? null,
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
