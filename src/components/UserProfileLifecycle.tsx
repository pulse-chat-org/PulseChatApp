import { useEffect } from 'react';
import { useCurrentUserProfileQuery } from '../hooks/queries/useUserQueries';
import { profileLoaded } from '../store/authSlice';
import { useAppDispatch } from '../store/hooks';

type UserProfileLifecycleProps = {
  enabled: boolean;
};

export default function UserProfileLifecycle({
  enabled,
}: UserProfileLifecycleProps) {
  const dispatch = useAppDispatch();
  const profileQuery = useCurrentUserProfileQuery(enabled);

  useEffect(() => {
    if (profileQuery.data) {
      dispatch(profileLoaded(profileQuery.data));
    }
  }, [dispatch, profileQuery.data]);

  return null;
}
