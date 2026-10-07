import { useAppStateRefetch } from '../hooks/useAppStateRefetch';
import { useFcmTokenRefresh } from '../hooks/useFcmTokenRefresh';
import { useForegroundMessaging } from '../hooks/useForegroundMessaging';
import { useNotificationNavigation } from '../hooks/useNotificationNavigation';
import { useNotificationDeviceRegistration } from '../hooks/useNotificationDeviceRegistration';
import { useNetworkStateSync } from '../hooks/useNetworkStateSync';
import { usePresenceHeartbeat } from '../hooks/usePresenceHeartbeat';

type FirebaseMessagingLifecycleProps = {
  enabled: boolean;
};

export default function FirebaseMessagingLifecycle({
  enabled,
}: FirebaseMessagingLifecycleProps) {
  useNotificationDeviceRegistration(enabled);
  useFcmTokenRefresh(enabled);
  useForegroundMessaging(enabled);
  useAppStateRefetch(enabled);
  useNetworkStateSync(enabled);
  useNotificationNavigation(enabled);
  usePresenceHeartbeat(enabled);

  return null;
}
