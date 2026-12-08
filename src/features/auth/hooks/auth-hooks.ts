import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '../../../services/auth/authService';
import { profilesService } from '../../../services/profile/profilesService';
import { profileQueryKey } from '../AuthProvider';

type SignInInput = {
  identity: string;
  password: string;
};

export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ identity, password }: SignInInput) => {
      const session = await authService.login(identity, password);
      const profile = await queryClient.fetchQuery({
        queryKey: profileQueryKey(session.user.id),
        queryFn: () => profilesService.getMyProfile(),
        staleTime: 5 * 60_000,
      });

      return { session, profile };
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
    },
  });
}
