import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadsService, type UploadResult, type PresignedUrlResult } from '@/services/uploads';
import { subtitlesService } from '@/services/subtitles';

export function useUploadFile() {
  return useMutation({
    mutationFn: ({ file, folder }: { file: File; folder: string }) =>
      uploadsService.uploadFile(file, folder),
  });
}

export function usePresignedUpload() {
  return useMutation({
    mutationFn: async ({ file, folder }: { file: File; folder: string }) => {
      const presigned = await uploadsService.requestPresignedUrl(
        folder,
        file.name,
        file.type,
      );
      await uploadsService.uploadViaPresignedUrl(presigned.uploadUrl, file);
      return {
        key: presigned.key,
        publicUrl: presigned.publicUrl,
      };
    },
  });
}

export function useDeleteFile() {
  return useMutation({
    mutationFn: (url: string) => uploadsService.deleteFile(url),
  });
}

export function useAddSubtitle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, data }: {
      episodeId: string;
      data: { language: string; label: string; fileUrl: string };
    }) => subtitlesService.create(episodeId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['episodes'] }),
  });
}

export function useRemoveSubtitle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ episodeId, subtitleId }: { episodeId: string; subtitleId: string }) =>
      subtitlesService.remove(episodeId, subtitleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['episodes'] }),
  });
}
