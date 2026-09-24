import { useQuery } from '@tanstack/react-query';
import { getCurrentUserProfile, getPublicUserProfile } from '../../api/users';
import { queryKeys } from '../../constants/queryKeys';

export function useCurrentUserProfileQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.currentUserProfile,
    queryFn: ({ signal }) => getCurrentUserProfile(signal),
    enabled,
  });
}

export function useUserProfileQuery(userId: string) {
  return useQuery({
    queryKey: queryKeys.userProfile(userId),
    queryFn: ({ signal }) => getPublicUserProfile(userId, signal),
  });
}
