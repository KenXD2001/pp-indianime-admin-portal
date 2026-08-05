import apiClient from '@/services/api';
import { Genre } from '@/types';

export const genresService = {
  async getAll(): Promise<Genre[]> {
    const response = await apiClient.get('/api/v1/genres');
    return response.data.data;
  },

  async getById(id: string): Promise<Genre> {
    const response = await apiClient.get(`/api/v1/genres/${id}`);
    return response.data.data;
  },

  async create(data: { name: string; slug: string }): Promise<Genre> {
    const response = await apiClient.post('/api/v1/genres', data);
    return response.data.data;
  },

  async update(id: string, data: { name?: string; slug?: string }): Promise<Genre> {
    const response = await apiClient.put(`/api/v1/genres/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/genres/${id}`);
  },
};
