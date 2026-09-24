import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateCurrentUserProfile } from '../../api/users';
import { queryKeys } from '../../constants/queryKeys';
import { profileLoaded } from '../../store/authSlice';
import { useAppDispatch } from '../../store/hooks';
import type { UserProfileUpdateRequest } from '../../types/request/userProfile';
import type { UserProfileResponse } from '../../types/response';

export function useUpdateCurrentUserProfileMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UserProfileUpdateRequest) =>
      updateCurrentUserProfile(request),
    onSuccess: (profile: UserProfileResponse) => {
      queryClient.setQueryData(queryKeys.currentUserProfile, profile);
      dispatch(profileLoaded(profile));
    },
  });
}
