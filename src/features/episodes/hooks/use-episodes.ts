import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { episodesService } from '../services/episodes.service';

export function useEpisodes(seasonId: string) {
  return useQuery({
    queryKey: ['episodes', seasonId],
    queryFn: () => episodesService.getBySeason(seasonId),
    enabled: !!seasonId,
  });
}

export function useCreateEpisode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ seasonId, data }: { seasonId: string; data: Parameters<typeof episodesService.create>[1] }) =>
      episodesService.create(seasonId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['episodes'] }),
  });
}

export function useUpdateEpisode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof episodesService.update>[1] }) =>
      episodesService.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['episodes'] }),
  });
}

export function useDeleteEpisode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => episodesService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['episodes'] }),
  });
}

export function useToggleEpisodePublish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => episodesService.togglePublish(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['episodes'] }),
  });
}
