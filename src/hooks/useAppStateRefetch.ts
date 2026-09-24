import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { APP_STATE } from '../constants/events';
import { synchronizePendingRealtimeQueries } from '../services/pendingRealtimeSync';
import { FIREBASE_MESSAGING_LOGS } from '../constants/firebaseMessaging';

export function useAppStateRefetch(enabled: boolean): void {
  const queryClient = useQueryClient();
  const pendingSyncRef = useRef<Promise<void> | null>(null);
  const synchronizePendingQueries = useCallback(() => {
    if (pendingSyncRef.current) return;

    const pendingSync = synchronizePendingRealtimeQueries(queryClient)
      .catch(error => {
        console.warn(FIREBASE_MESSAGING_LOGS.REALTIME_SYNC_FAILED, error);
      })
      .finally(() => {
        if (pendingSyncRef.current === pendingSync) {
          pendingSyncRef.current = null;
        }
      });

    pendingSyncRef.current = pendingSync;
  }, [queryClient]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (AppState.currentState === APP_STATE.ACTIVE) {
      synchronizePendingQueries();
    }
    const subscription = AppState.addEventListener('change', state => {
      if (state === APP_STATE.ACTIVE) {
        synchronizePendingQueries();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [enabled, synchronizePendingQueries]);
}
