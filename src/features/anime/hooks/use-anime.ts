import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { animeService } from '../services/anime.service';

interface AnimeFilters {
  page?: number;
  limit?: number;
  search?: string;
  format?: string;
  source?: string;
  countryOfOrigin?: string;
  seasonYear?: string;
  status?: string;
  studioId?: string;
  genreId?: string;
  tagId?: string;
  sort?: string;
  isPublished?: string;
}

export function useAnimeList(filters: AnimeFilters = {}) {
  return useQuery({
    queryKey: ['anime', filters],
    queryFn: () => animeService.getAll(filters),
  });
}

export function useAnime(id: string) {
  return useQuery({
    queryKey: ['anime', id],
    queryFn: () => animeService.getById(id),
    enabled: !!id,
  });
}

export function useCreateAnime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof animeService.create>[0]) => animeService.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['anime'] }),
  });
}

export function useUpdateAnime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof animeService.update>[1] }) =>
      animeService.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['anime'] }),
  });
}

export function useDeleteAnime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => animeService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['anime'] }),
  });
}

export function useToggleAnimePublish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => animeService.togglePublish(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['anime'] }),
  });
}
