import { useIsFocused } from '@react-navigation/native';
import { useAppActive } from './useAppActive';

export function useScreenActive(): boolean {
  const focused = useIsFocused();
  const active = useAppActive();
  return focused && active;
}
