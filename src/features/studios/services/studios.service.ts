import apiClient from '@/services/api';
import { Studio } from '@/types';

export const studiosService = {
  async getAll(): Promise<Studio[]> {
    const response = await apiClient.get('/api/v1/studios');
    return response.data.data;
  },

  async getById(id: string): Promise<Studio> {
    const response = await apiClient.get(`/api/v1/studios/${id}`);
    return response.data.data;
  },

  async create(data: { name: string; logoUrl?: string; website?: string }): Promise<Studio> {
    const response = await apiClient.post('/api/v1/studios', data);
    return response.data.data;
  },

  async update(id: string, data: { name?: string; logoUrl?: string; website?: string }): Promise<Studio> {
    const response = await apiClient.put(`/api/v1/studios/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/studios/${id}`);
  },
};
