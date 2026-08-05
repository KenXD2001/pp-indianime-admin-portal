import apiClient from '@/services/api';
import { Tag } from '@/types';

export const tagsService = {
  async getAll(): Promise<Tag[]> {
    const response = await apiClient.get('/api/v1/tags');
    return response.data.data;
  },

  async getById(id: string): Promise<Tag> {
    const response = await apiClient.get(`/api/v1/tags/${id}`);
    return response.data.data;
  },

  async create(data: { name: string; slug: string }): Promise<Tag> {
    const response = await apiClient.post('/api/v1/tags', data);
    return response.data.data;
  },

  async update(id: string, data: { name?: string; slug?: string }): Promise<Tag> {
    const response = await apiClient.put(`/api/v1/tags/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/tags/${id}`);
  },
};
