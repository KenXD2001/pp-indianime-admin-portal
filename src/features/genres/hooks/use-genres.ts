import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { genresService } from '../services/genres.service';

export function useGenres() {
  return useQuery({
    queryKey: ['genres'],
    queryFn: () => genresService.getAll(),
  });
}

export function useCreateGenre() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; slug: string }) => genresService.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['genres'] }),
  });
}

export function useUpdateGenre() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; slug?: string } }) =>
      genresService.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['genres'] }),
  });
}

export function useDeleteGenre() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => genresService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['genres'] }),
  });
}
