import { useQuery } from '@tanstack/react-query';
import { getContacts } from '../../api/contacts';
import { queryKeys } from '../../constants/queryKeys';

export function useContactsQuery() {
  return useQuery({
    queryKey: queryKeys.contacts,
    queryFn: ({ signal }) => getContacts(signal),
  });
}
