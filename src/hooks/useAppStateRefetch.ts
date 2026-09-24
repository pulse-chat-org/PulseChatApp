import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';

export function useAppStateRefetch(enabled: boolean): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        return;
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.messagesRoot,
      });
    });

    return () => subscription.remove();
  }, [enabled, queryClient]);
}
