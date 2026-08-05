import apiClient from '@/services/api';
import { Episode } from '@/types';

export const episodesService = {
  async getBySeason(seasonId: string): Promise<Episode[]> {
    const response = await apiClient.get(`/api/v1/seasons/${seasonId}/episodes`);
    return response.data.data;
  },

  async getById(id: string): Promise<Episode> {
    const response = await apiClient.get(`/api/v1/episodes/${id}`);
    return response.data.data;
  },

  async create(seasonId: string, data: {
    episodeNumber: number;
    title: string;
    synopsis?: string;
    duration?: number;
    thumbnailUrl?: string;
  }): Promise<Episode> {
    const response = await apiClient.post(`/api/v1/seasons/${seasonId}/episodes`, data);
    return response.data.data;
  },

  async update(id: string, data: {
    episodeNumber?: number;
    title?: string;
    synopsis?: string;
    duration?: number;
    thumbnailUrl?: string;
  }): Promise<Episode> {
    const response = await apiClient.put(`/api/v1/episodes/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/episodes/${id}`);
  },

  async togglePublish(id: string): Promise<Episode> {
    const response = await apiClient.put(`/api/v1/episodes/${id}/publish`);
    return response.data.data;
  },
};
