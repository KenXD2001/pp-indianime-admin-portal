export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  role: 'USER' | 'ADMIN';
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Anime {
  id: string;
  title: string;
  synopsis: string | null;
  posterUrl: string | null;
  bannerUrl: string | null;
  type: string | null;
  releaseDate: string | null;
  status: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  studioId: string | null;
  studio?: Studio;
  genres?: AnimeGenre[];
  seasons?: Season[];
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
  _count?: { anime: number };
}

export interface AnimeGenre {
  id: string;
  animeId: string;
  genreId: string;
  genre: Genre;
}

export interface Studio {
  id: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  _count?: { anime: number };
}

export interface Season {
  id: string;
  title: string;
  synopsis: string | null;
  order: number;
  animeId: string;
  createdAt: string;
  updatedAt: string;
  episodes?: Episode[];
}

export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  synopsis: string | null;
  duration: number | null;
  thumbnailUrl: string | null;
  processingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  seasonId: string;
  createdAt: string;
  updatedAt: string;
  assets?: EpisodeAsset[];
  subtitles?: Subtitle[];
}

export interface EpisodeAsset {
  id: string;
  quality: string;
  playlistUrl: string;
  fileSize: number | null;
  episodeId: string;
}

export interface Subtitle {
  id: string;
  language: string;
  label: string;
  fileUrl: string;
  episodeId: string;
}

export interface PaginationResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AnimeListResponse extends PaginationResponse<Anime> {
  anime: Anime[];
}

export interface UserListResponse extends PaginationResponse<User> {
  users: User[];
}

export interface WatchHistory {
  id: string;
  progress: number;
  duration: number;
  percentage: number;
  watchedAt: string;
  userId: string;
  episodeId: string;
  episode?: Episode;
}
