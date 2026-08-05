import apiClient from '@/services/api';
import { Subtitle } from '@/types';

interface ApiResponse<T> {
  data: T;
  timestamp: string;
  path: string;
}

export const subtitlesService = {
  async create(episodeId: string, data: {
    language: string;
    label: string;
    fileUrl: string;
  }): Promise<Subtitle> {
    const response = await apiClient.post<ApiResponse<Subtitle>>(`/api/v1/episodes/${episodeId}/subtitles`, data);
    return response.data.data;
  },

  async remove(episodeId: string, subtitleId: string): Promise<void> {
    await apiClient.delete(`/api/v1/episodes/${episodeId}/subtitles/${subtitleId}`);
  },
};
