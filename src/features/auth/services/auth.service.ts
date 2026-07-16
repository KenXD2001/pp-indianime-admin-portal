import apiClient from '@/services/api';
import { AuthResponse } from '@/types';

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post('/api/v1/auth/login', { email, password });
    return response.data.data;
  },

  async register(email: string, username: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post('/api/v1/auth/register', {
      email,
      username,
      password,
    });
    return response.data.data;
  },

  async getProfile() {
    const response = await apiClient.get('/api/v1/auth/me');
    return response.data.data;
  },

  async logout() {
    await apiClient.post('/api/v1/auth/logout');
  },
};
