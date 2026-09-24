import { useEffect } from 'react';
import { getMessaging, onMessage } from '@react-native-firebase/messaging';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';

export function useForegroundMessaging(enabled: boolean): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    return onMessage(getMessaging(), remoteMessage => {
      const conversationId = remoteMessage.data?.conversationId;

      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations,
      });

      if (typeof conversationId === 'string') {
        queryClient.invalidateQueries({
          queryKey: queryKeys.messages(conversationId),
        });
      }
    });
  }, [enabled, queryClient]);
}
