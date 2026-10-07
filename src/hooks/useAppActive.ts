import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { APP_STATE } from '../constants/events';

export function useAppActive(): boolean {
  const [active, setActive] = useState(
    AppState.currentState === APP_STATE.ACTIVE,
  );
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      setActive(state === APP_STATE.ACTIVE);
    });
    return () => subscription.remove();
  }, []);
  return active;
}
