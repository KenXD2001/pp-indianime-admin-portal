import apiClient from '@/services/api';
import { Season } from '@/types';

export const seasonsService = {
  async getByAnime(animeId: string): Promise<Season[]> {
    const response = await apiClient.get(`/api/v1/anime/${animeId}/seasons`);
    return response.data.data;
  },

  async getById(id: string): Promise<Season> {
    const response = await apiClient.get(`/api/v1/seasons/${id}`);
    return response.data.data;
  },

  async create(animeId: string, data: { title?: string; synopsis?: string; seasonPeriod?: string; seasonYear?: number; posterUrl?: string; trailerUrl?: string }): Promise<Season> {
    const response = await apiClient.post(`/api/v1/anime/${animeId}/seasons`, data);
    return response.data.data;
  },

  async update(id: string, data: { title?: string; synopsis?: string; seasonPeriod?: string; seasonYear?: number; posterUrl?: string; trailerUrl?: string }): Promise<Season> {
    const response = await apiClient.put(`/api/v1/seasons/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/seasons/${id}`);
  },
};
