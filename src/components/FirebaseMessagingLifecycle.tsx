import { useAppStateRefetch } from '../hooks/useAppStateRefetch';
import { useFcmTokenRefresh } from '../hooks/useFcmTokenRefresh';
import { useForegroundMessaging } from '../hooks/useForegroundMessaging';
import { useNotificationNavigation } from '../hooks/useNotificationNavigation';

type Props = {
  enabled: boolean;
};

export default function FirebaseMessagingLifecycle({ enabled }: Props) {
  useFcmTokenRefresh(enabled);
  useForegroundMessaging(enabled);
  useAppStateRefetch(enabled);
  useNotificationNavigation(enabled);

  return null;
}
