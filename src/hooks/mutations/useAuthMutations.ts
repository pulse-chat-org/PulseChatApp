import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login, logoutCurrentUser, register } from '../../api/auth';
import { saveTokens } from '../../security';
import type { AuthTokensResponse } from '../../types/response';
import { registerCurrentDevice } from '../../services/firebaseMessaging';

async function persistTokens(tokens: AuthTokensResponse) {
  if (!tokens.idToken && !tokens.refreshToken) {
    throw new Error('Authentication response did not include tokens');
  }

  await saveTokens(tokens.idToken, tokens.refreshToken);
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: async tokens => {
      queryClient.clear();
      await persistTokens(tokens);
      registerCurrentDevice();
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: register,
    onSuccess: async tokens => {
      queryClient.clear();
      await persistTokens(tokens);
      registerCurrentDevice();
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutCurrentUser,
    onSettled: () => {
      queryClient.clear();
    },
  });
}
