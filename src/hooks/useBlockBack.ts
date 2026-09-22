import { useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

const BACK_ACTIONS = new Set(['GO_BACK', 'POP', 'POP_TO_TOP']);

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
        'hardwareBackPress',
        () => true,
      );

      return () => subscription.remove();
    }, [isBlocked]),
  );
}
