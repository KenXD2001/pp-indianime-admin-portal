import apiClient from '@/services/api';
import { Anime, AnimeListResponse, AnimeRelation, RelationInput } from '@/types';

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

export const animeService = {
  async getAll(filters: AnimeFilters = {}): Promise<AnimeListResponse> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== null) {
        params.append(key, String(value));
      }
    });
    const response = await apiClient.get(`/api/v1/anime?${params.toString()}`);
    return response.data.data;
  },

  async getById(id: string): Promise<Anime> {
    const response = await apiClient.get(`/api/v1/anime/${id}`);
    return response.data.data;
  },

  async create(data: Partial<Anime> & { genreIds?: string[]; tagIds?: string[] }): Promise<Anime> {
    const response = await apiClient.post('/api/v1/anime', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<Anime> & { genreIds?: string[]; tagIds?: string[] }): Promise<Anime> {
    const response = await apiClient.put(`/api/v1/anime/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/anime/${id}`);
  },

  async togglePublish(id: string): Promise<Anime> {
    const response = await apiClient.put(`/api/v1/anime/${id}/publish`);
    return response.data.data;
  },

  async getRelations(id: string): Promise<AnimeRelation[]> {
    const response = await apiClient.get(`/api/v1/anime/${id}/relations`);
    return response.data.data.relations;
  },

  async setRelations(id: string, relations: RelationInput[]): Promise<AnimeRelation[]> {
    const response = await apiClient.put(`/api/v1/anime/${id}/relations`, {
      relations,
    });
    return response.data.data;
  },
};
