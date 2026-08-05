import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studiosService } from '../services/studios.service';

export function useStudios() {
  return useQuery({
    queryKey: ['studios'],
    queryFn: () => studiosService.getAll(),
  });
}

export function useCreateStudio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; logoUrl?: string; website?: string }) =>
      studiosService.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studios'] }),
  });
}

export function useUpdateStudio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; logoUrl?: string; website?: string } }) =>
      studiosService.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studios'] }),
  });
}

export function useDeleteStudio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => studiosService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studios'] }),
  });
}
