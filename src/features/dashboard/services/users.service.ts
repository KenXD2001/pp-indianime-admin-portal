import apiClient from '@/services/api';

export interface DashboardStats {
  totalUsers: number;
  totalAnime: number;
  totalEpisodes: number;
  publishedAnime: number;
  totalGenres: number;
  totalStudios: number;
  totalSeasons: number;
  totalPublishedEpisodes: number;
}

export const usersService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get('/api/v1/users/dashboard');
    return response.data.data;
  },
};
