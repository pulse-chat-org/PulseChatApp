import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { APP_STATE } from '../constants/events';
import { synchronizePendingRealtimeQueries } from '../services/notification/pendingRealtimeSync';
import { FIREBASE_MESSAGING_LOGS } from '../constants/firebaseMessaging';
import { useCatchUpMessageDeliveriesMutation } from './mutations/useCatchUpMessageDeliveriesMutation';
import { queryKeys } from '../constants/queryKeys';
import { REACT_QUERY_CONFIG } from '../constants/reactQuery';

export function useAppStateRefetch(enabled: boolean): void {
  const queryClient = useQueryClient();
  const { mutateAsync: catchUpDeliveries } =
    useCatchUpMessageDeliveriesMutation();
  const pendingSyncRef = useRef<Promise<void> | null>(null);

  const synchronizeActiveSession = useCallback(() => {
    if (pendingSyncRef.current) return;

    const pendingSync = (async () => {
      await catchUpDeliveries();
      await synchronizePendingRealtimeQueries(queryClient);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.conversations,
          refetchType: REACT_QUERY_CONFIG.REALTIME_REFETCH_TYPE,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.messagesRoot,
          refetchType: REACT_QUERY_CONFIG.REALTIME_REFETCH_TYPE,
        }),
      ]);
    })()
      .catch(error => {
        console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
      })
      .finally(() => {
        if (pendingSyncRef.current === pendingSync) {
          pendingSyncRef.current = null;
        }
      });

    pendingSyncRef.current = pendingSync;
  }, [catchUpDeliveries, queryClient]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (AppState.currentState === APP_STATE.ACTIVE) {
      synchronizeActiveSession();
    }
    const subscription = AppState.addEventListener('change', state => {
      if (state === APP_STATE.ACTIVE) {
        synchronizeActiveSession();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [enabled, synchronizeActiveSession]);
}
