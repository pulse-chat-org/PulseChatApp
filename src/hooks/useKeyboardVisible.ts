import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { KEYBOARD_EVENTS, PLATFORMS } from '../constants/platform';

export default function useKeyboardVisible() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === PLATFORMS.IOS
        ? KEYBOARD_EVENTS.IOS_SHOW
        : KEYBOARD_EVENTS.ANDROID_SHOW;
    const hideEvent =
      Platform.OS === PLATFORMS.IOS
        ? KEYBOARD_EVENTS.IOS_HIDE
        : KEYBOARD_EVENTS.ANDROID_HIDE;
    const showSubscription = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true),
    );
    const hideSubscription = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return isKeyboardVisible;
}
