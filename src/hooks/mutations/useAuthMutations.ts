import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login, logoutCurrentUser, register } from '../../api/auth';
import { saveTokens } from '../../security';
import type { AuthTokensResponse } from '../../types/response';
import { API_ERRORS } from '../../constants/apiErrors';
import { saveLastUsername } from '../../services/usernameCache';

async function persistTokens(tokens: AuthTokensResponse) {
  if (!tokens.idToken && !tokens.refreshToken) {
    throw new Error(API_ERRORS.AUTH_TOKENS_MISSING);
  }

  await saveTokens(tokens.idToken, tokens.refreshToken);
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: async (tokens, request) => {
      queryClient.clear();
      await persistTokens(tokens);
      await saveLastUsername(request.username);
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: register,
    onSuccess: async (tokens, request) => {
      queryClient.clear();
      await persistTokens(tokens);
      await saveLastUsername(request.username);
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
