import apiClient from '@/services/api';
import { User, UserListResponse } from '@/types';

export const usersService = {
  async getAll(page = 1, limit = 10): Promise<UserListResponse> {
    const response = await apiClient.get(`/api/v1/users?page=${page}&limit=${limit}`);
    return response.data.data;
  },

  async getById(id: string): Promise<User> {
    const response = await apiClient.get(`/api/v1/users/${id}`);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/users/${id}`);
  },

  async updateProfile(data: { displayName?: string; username?: string }): Promise<User> {
    const response = await apiClient.patch('/api/v1/users/profile', data);
    return response.data.data;
  },

  async updatePassword(data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> {
    const response = await apiClient.patch('/api/v1/users/password', data);
    return response.data.data;
  },
};
