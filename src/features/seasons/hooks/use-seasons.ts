import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { seasonsService } from '../services/seasons.service';

export function useSeasons(animeId: string) {
  return useQuery({
    queryKey: ['seasons', animeId],
    queryFn: () => seasonsService.getByAnime(animeId),
    enabled: !!animeId,
  });
}

export function useCreateSeason() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ animeId, data }: {
      animeId: string;
      data: {
        title?: string;
        synopsis?: string;
        seasonPeriod?: string;
        seasonYear?: number;
        posterUrl?: string;
        trailerUrl?: string;
      };
    }) => seasonsService.create(animeId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['seasons'] }),
  });
}

export function useUpdateSeason() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: {
      id: string;
      data: {
        title?: string;
        synopsis?: string;
        seasonPeriod?: string;
        seasonYear?: number;
        posterUrl?: string;
        trailerUrl?: string;
      };
    }) => seasonsService.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['seasons'] }),
  });
}

export function useDeleteSeason() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => seasonsService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['seasons'] }),
  });
}
