import { useQuery } from '@tanstack/react-query';
import { usersService } from '../services/users.service';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => usersService.getDashboardStats(),
  });
}
