import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';

export function useNetworkStateSync(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    return NetInfo.addEventListener(state => {
      onlineManager.setOnline(
        state.isConnected === true && state.isInternetReachable !== false,
      );
    });
  }, [enabled]);
}
