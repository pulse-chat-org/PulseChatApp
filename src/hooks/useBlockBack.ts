import { useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BACK_ACTIONS, BACK_HANDLER_EVENT } from '../constants/events';

export default function useBlockBack(isBlocked: boolean) {
  const navigation = useNavigation();

  useEffect(() => {
    if (!isBlocked) {
      return undefined;
    }

    return navigation.addListener('beforeRemove', event => {
      if (BACK_ACTIONS.has(event.data.action.type)) {
        event.preventDefault();
      }
    });
  }, [isBlocked, navigation]);

  useFocusEffect(
    useCallback(() => {
      if (!isBlocked) {
        return undefined;
      }

      const subscription = BackHandler.addEventListener(
        BACK_HANDLER_EVENT,
        () => true,
      );

      return () => subscription.remove();
    }, [isBlocked]),
  );
}
