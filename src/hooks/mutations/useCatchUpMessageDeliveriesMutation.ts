import { useMutation } from '@tanstack/react-query';
import { catchUpMessageDeliveries } from '../../api/messages';

export function useCatchUpMessageDeliveriesMutation() {
  return useMutation({
    mutationFn: () => catchUpMessageDeliveries(),
  });
}
