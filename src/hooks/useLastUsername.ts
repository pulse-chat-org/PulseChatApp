import { useEffect, useState } from 'react';
import { getLastUsername } from '../services/usernameCache';

type LastUsernameState = {
  lastUsername: string;
  loading: boolean;
};

export function useLastUsername(): LastUsernameState {
  const [state, setState] = useState<LastUsernameState>({
    lastUsername: '',
    loading: true,
  });

  useEffect(() => {
    let active = true;

    getLastUsername()
      .then(lastUsername => {
        if (active) {
          setState({ lastUsername: lastUsername ?? '', loading: false });
        }
      })
      .catch(() => {
        if (active) {
          setState({ lastUsername: '', loading: false });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
