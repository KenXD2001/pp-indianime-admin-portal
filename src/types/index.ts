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

export interface Genre {
  id: string;
  name: string;
  slug: string;
  _count?: { anime: number };
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  _count?: { animeTags: number };
}

export interface AnimeTag {
  id: string;
  animeId: string;
  tagId: string;
  tag: Tag;
}

export interface Studio {
  id: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  _count?: { anime: number };
}

export interface AnimeGenre {
  id: string;
  animeId: string;
  genreId: string;
  genre: Genre;
}

export interface RelatedAnimeCard {
  id: string;
  title: string;
  posterUrl: string | null;
  bannerUrl: string | null;
  format: string | null;
  type: string | null;
  seasonYear: number | null;
  releaseDate: string | null;
  averageRating: number | null;
  totalEpisodes: number | null;
  status: string | null;
  countryOfOrigin: string | null;
}

export type RelationType =
  | 'PREQUEL'
  | 'SEQUEL'
  | 'SIDE_STORY'
  | 'MOVIE'
  | 'ONA'
  | 'OVA'
  | 'SPECIAL'
  | 'SPIN_OFF'
  | 'SUMMARY'
  | 'OTHER';

export interface AnimeRelation {
  id: string;
  relation: RelationType;
  order: number;
  direction?: 'outgoing' | 'incoming';
  relatedAnime?: RelatedAnimeCard;
  anime?: RelatedAnimeCard;
}

export interface RelationInput {
  relatedAnimeId: string;
  relation: RelationType;
  order?: number;
}

export interface Season {
  id: string;
  title: string | null;
  synopsis: string | null;
  order: number;
  seasonPeriod: string | null;
  seasonYear: number | null;
  posterUrl: string | null;
  trailerUrl: string | null;
  animeId: string;
  createdAt: string;
  updatedAt: string;
  episodes?: Episode[];
  anime?: Anime;
  _count?: { episodes: number };
}

export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  synopsis: string | null;
  duration: number | null;
  thumbnailUrl: string | null;
  isPublished: boolean;
  processingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  seasonId: string;
  createdAt: string;
  updatedAt: string;
  assets?: EpisodeAsset[];
  subtitles?: Subtitle[];
  season?: Season;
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

export interface Anime {
  id: string;
  title: string;
  synopsis: string | null;
  posterUrl: string | null;
  bannerUrl: string | null;
  type: string | null;
  format: string | null;
  releaseDate: string | null;
  seasonYear: number | null;
  status: string | null;
  totalEpisodes: number | null;
  averageRating: number | null;
  source: string | null;
  countryOfOrigin: string | null;
  isPublished: boolean;
  relations?: AnimeRelation[];
  createdAt: string;
  updatedAt: string;
  studioId: string | null;
  studio?: Studio;
  genres?: AnimeGenre[];
  tags?: AnimeTag[];
  seasons?: Season[];
  completionPercentage?: number | null;
}

export interface PaginationResponse {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AnimeListResponse extends PaginationResponse {
  anime: Anime[];
}

export interface UserListResponse extends PaginationResponse {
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
