'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ChevronDown,
  Eye,
  EyeOff,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  useAnimeList,
  useCreateAnime,
  useUpdateAnime,
  useDeleteAnime,
  useToggleAnimePublish,
} from '@/features/anime/hooks/use-anime';
import { useGenres } from '@/features/genres/hooks/use-genres';
import { useStudios } from '@/features/studios/hooks/use-studios';
import { useTags } from '@/features/tags/hooks/use-tags';
import { RelationsManager } from '@/features/anime/components/relations-manager';
import type { Anime } from '@/types';
import { apiErrorMessage } from '@/lib/api-error';

const animeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  synopsis: z.string().optional(),
  format: z.string().optional(),
  status: z.string().optional(),
  source: z.string().optional(),
  countryOfOrigin: z.string().optional(),
  seasonYear: z.coerce.number().optional(),
  totalEpisodes: z.coerce.number().optional(),
  averageRating: z.coerce.number().min(0).max(10).optional(),
  studioId: z.string().optional(),
  posterUrl: z.string().optional(),
  bannerUrl: z.string().optional(),
});
type AnimeFormInput = z.input<typeof animeSchema>;
type AnimeFormData = z.output<typeof animeSchema>;

const FORMATS = ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL', 'MUSIC'] as const;
const STATUSES = ['ongoing', 'completed', 'upcoming'] as const;
const SOURCES = ['MANGA', 'LIGHT_NOVEL', 'WEB_NOVEL', 'VISUAL_NOVEL', 'GAME', 'ORIGINAL', 'OTHER'] as const;
const COUNTRIES = ['JAPAN', 'CHINA', 'KOREA', 'USA'] as const;

const STATUS_STYLES: Record<string, string> = {
  ongoing: 'bg-brand/10 text-brand-accent',
  completed: 'bg-success/10 text-success',
  upcoming: 'bg-warning/10 text-warning',
};

const FORMAT_STYLES: Record<string, string> = {
  TV: 'bg-blue-500/10 text-blue-400',
  MOVIE: 'bg-purple-500/10 text-purple-400',
  OVA: 'bg-teal-500/10 text-teal-400',
  ONA: 'bg-orange-500/10 text-orange-400',
  SPECIAL: 'bg-pink-500/10 text-pink-400',
  MUSIC: 'bg-yellow-500/10 text-yellow-400',
};

export default function AnimePage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState<Anime | null>(null);
  const [selectedGenreIds, setSelectedGenreIds] = useState<string[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const limit = 10;

  const { data, isLoading } = useAnimeList({
    page,
    limit,
    search: search || undefined,
    status: statusFilter || undefined,
  });

  const { data: genres } = useGenres();
  const { data: studios } = useStudios();
  const { data: tags } = useTags();
  const createAnime = useCreateAnime();
  const updateAnime = useUpdateAnime();
  const deleteAnime = useDeleteAnime();
  const togglePublish = useToggleAnimePublish();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnimeFormInput, unknown, AnimeFormData>({
    resolver: zodResolver(animeSchema),
  });

  const animeList = data?.anime ?? [];
  const pagination = data?.pagination;

  const openCreateModal = () => {
    setEditingAnime(null);
    setSelectedGenreIds([]);
    setSelectedTagIds([]);
    reset({
      title: '',
      synopsis: '',
      format: '',
      status: '',
      source: '',
      countryOfOrigin: '',
      seasonYear: undefined,
      totalEpisodes: undefined,
      averageRating: undefined,
      studioId: '',
      posterUrl: '',
      bannerUrl: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (anime: Anime) => {
    setEditingAnime(anime);
    setSelectedGenreIds(anime.genres?.map((g) => g.genreId) ?? []);
    setSelectedTagIds(anime.tags?.map((t) => t.tagId) ?? []);
    reset({
      title: anime.title,
      synopsis: anime.synopsis ?? '',
      format: anime.format ?? '',
      status: anime.status ?? '',
      source: anime.source ?? '',
      countryOfOrigin: anime.countryOfOrigin ?? '',
      seasonYear: anime.seasonYear ?? undefined,
      totalEpisodes: anime.totalEpisodes ?? undefined,
      averageRating: anime.averageRating ?? undefined,
      studioId: anime.studioId ?? '',
      posterUrl: anime.posterUrl ?? '',
      bannerUrl: anime.bannerUrl ?? '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAnime(null);
    setSelectedGenreIds([]);
    setSelectedTagIds([]);
    reset();
  };

  const onSubmit = (data: AnimeFormData) => {
    const payload = {
      ...data,
      genreIds: selectedGenreIds,
      tagIds: selectedTagIds,
    };

    if (editingAnime) {
      updateAnime.mutate(
        { id: editingAnime.id, data: payload },
        {
          onSuccess: () => {
            closeModal();
            alert('Anime updated successfully.');
          },
          onError: (err: Error) => {
            alert(apiErrorMessage(err, 'Failed to update anime.'));
          },
        }
      );
    } else {
      createAnime.mutate(payload, {
        onSuccess: () => {
          closeModal();
          alert('Anime created successfully.');
        },
        onError: (err: Error) => {
          alert(apiErrorMessage(err, 'Failed to create anime.'));
        },
      });
    }
  };

  const handleDelete = (anime: Anime) => {
    if (window.confirm(`Delete "${anime.title}"? This cannot be undone.`)) {
      deleteAnime.mutate(anime.id, {
        onError: (err: Error) => {
          alert(apiErrorMessage(err, 'Failed to delete anime.'));
        },
      });
    }
  };

  const handleTogglePublish = (anime: Anime) => {
    togglePublish.mutate(anime.id, {
      onError: (err: Error) => {
        alert(apiErrorMessage(err, 'Failed to toggle publish status.'));
      },
    });
  };

  const toggleGenreId = (id: string) => {
    setSelectedGenreIds((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleTagId = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Anime</h1>
          <p className="text-muted-foreground">Manage your anime library.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-accent"
        >
          <Plus className="h-4 w-4" />
          Add Anime
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search anime..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border border-input bg-secondary pl-9 pr-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="appearance-none rounded-md border border-input bg-secondary px-3 py-2 pr-8 text-sm text-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
          >
            <option value="">All Status</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="upcoming">Upcoming</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-4 flex-1 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-20 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-24 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-16 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-20 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-16 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-24 animate-pulse rounded bg-secondary" />
              </div>
            ))}
          </div>
        ) : animeList.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              {search || statusFilter
                ? 'No anime found matching your filters.'
                : 'No anime found. Add your first anime to get started.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 pr-4 font-medium text-muted-foreground">Title</th>
                    <th className="pb-3 pr-4 font-medium text-muted-foreground">Format</th>
                    <th className="pb-3 pr-4 font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 pr-4 font-medium text-muted-foreground">Rating</th>
                    <th className="pb-3 pr-4 font-medium text-muted-foreground">Published</th>
                    <th className="pb-3 pr-4 font-medium text-muted-foreground">Seasons</th>
                    <th className="pb-3 text-right font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {animeList.map((anime) => (
                    <tr
                      key={anime.id}
                      className="border-b border-border last:border-0"
                    >
                      <td className="py-3 pr-4 text-card-foreground">{anime.title}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${FORMAT_STYLES[anime.format ?? ''] ?? 'bg-muted text-muted-foreground'}`}
                        >
                          {anime.format ?? '-'}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[anime.status ?? ''] ?? 'bg-muted text-muted-foreground'}`}
                        >
                          {anime.status ?? '—'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-card-foreground">
                        {anime.averageRating != null ? anime.averageRating.toFixed(1) : '—'}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            anime.isPublished
                              ? 'bg-success/10 text-success'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {anime.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-card-foreground">
                        {anime.seasons?.length ?? 0}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(anime)}
                            className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleTogglePublish(anime)}
                            className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
                            title={anime.isPublished ? 'Unpublish' : 'Publish'}
                          >
                            {anime.isPublished ? (
                              <Eye className="h-4 w-4 text-success" />
                            ) : (
                              <EyeOff className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(anime)}
                            className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                  {pagination?.total != null && ` · ${pagination.total} total`}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-50"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/60" onClick={closeModal} />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-border bg-card shadow-lg">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-card-foreground">
                {editingAnime ? 'Edit Anime' : 'Add Anime'}
              </h2>
              <button
                onClick={closeModal}
                className="rounded p-1 text-muted-foreground hover:text-card-foreground"
              >
                &times;
              </button>
            </div>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="title" className="text-sm font-medium text-muted-foreground">
                      Title *
                    </label>
                    <input
                      id="title"
                      type="text"
                      placeholder="Anime title"
                      className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                      {...register('title')}
                    />
                    {errors.title && (
                      <p className="text-sm text-destructive">{errors.title.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="synopsis" className="text-sm font-medium text-muted-foreground">
                      Synopsis
                    </label>
                    <textarea
                      id="synopsis"
                      rows={3}
                      placeholder="Brief description of the anime"
                      className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                      {...register('synopsis')}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="format" className="text-sm font-medium text-muted-foreground">
                        Format
                      </label>
                      <div className="relative">
                        <select
                          id="format"
                          className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                          {...register('format')}
                        >
                          <option value="">Select format</option>
                          {FORMATS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="status" className="text-sm font-medium text-muted-foreground">
                        Status
                      </label>
                      <div className="relative">
                        <select
                          id="status"
                          className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                          {...register('status')}
                        >
                          <option value="">Select status</option>
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="source" className="text-sm font-medium text-muted-foreground">
                        Source
                      </label>
                      <div className="relative">
                        <select
                          id="source"
                          className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                          {...register('source')}
                        >
                          <option value="">Select source</option>
                          {SOURCES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="countryOfOrigin" className="text-sm font-medium text-muted-foreground">
                        Country of Origin
                      </label>
                      <div className="relative">
                        <select
                          id="countryOfOrigin"
                          className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                          {...register('countryOfOrigin')}
                        >
                          <option value="">Select country</option>
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="seasonYear" className="text-sm font-medium text-muted-foreground">
                        Season Year
                      </label>
                      <input
                        id="seasonYear"
                        type="number"
                        placeholder="e.g. 2024"
                        className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                        {...register('seasonYear')}
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="totalEpisodes" className="text-sm font-medium text-muted-foreground">
                        Total Episodes
                      </label>
                      <input
                        id="totalEpisodes"
                        type="number"
                        min={0}
                        placeholder="e.g. 24"
                        className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                        {...register('totalEpisodes')}
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="averageRating" className="text-sm font-medium text-muted-foreground">
                        Rating (0–10)
                      </label>
                      <input
                        id="averageRating"
                        type="number"
                        min={0}
                        max={10}
                        step={0.1}
                        placeholder="e.g. 8.5"
                        className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                        {...register('averageRating')}
                      />
                      {errors.averageRating && (
                        <p className="text-sm text-destructive">{errors.averageRating.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="studioId" className="text-sm font-medium text-muted-foreground">
                      Studio
                    </label>
                    <div className="relative">
                      <select
                        id="studioId"
                        className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                        {...register('studioId')}
                      >
                        <option value="">Select studio</option>
                        {studios?.map((studio) => (
                          <option key={studio.id} value={studio.id}>
                            {studio.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Genres</label>
                    <div className="flex flex-wrap gap-2 rounded-md border border-input bg-secondary p-3">
                      {genres?.length ? (
                        genres.map((genre) => (
                          <label
                            key={genre.id}
                            className="flex cursor-pointer items-center gap-1.5 text-sm text-foreground"
                          >
                            <input
                              type="checkbox"
                              checked={selectedGenreIds.includes(genre.id)}
                              onChange={() => toggleGenreId(genre.id)}
                              className="h-4 w-4 rounded border-input bg-secondary accent-brand"
                            />
                            {genre.name}
                          </label>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground">No genres available.</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Tags</label>
                    <div className="flex flex-wrap gap-2 rounded-md border border-input bg-secondary p-3">
                      {tags?.length ? (
                        tags.map((tag) => (
                          <label
                            key={tag.id}
                            className="flex cursor-pointer items-center gap-1.5 text-sm text-foreground"
                          >
                            <input
                              type="checkbox"
                              checked={selectedTagIds.includes(tag.id)}
                              onChange={() => toggleTagId(tag.id)}
                              className="h-4 w-4 rounded border-input bg-secondary accent-brand"
                            />
                            {tag.name}
                          </label>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground">No tags available.</p>
                      )}
                    </div>
                  </div>

                  {/* Relations (franchise chain) - only for existing entries */}
                  {editingAnime && (
                    <div className="space-y-2">
                      <RelationsManager animeId={editingAnime.id} />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label htmlFor="posterUrl" className="text-sm font-medium text-muted-foreground">
                      Poster URL (Vertical 2:3 image for cards)
                    </label>
                    <input
                      id="posterUrl"
                      type="text"
                      placeholder="https://example.com/poster.jpg"
                      className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                      {...register('posterUrl')}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="bannerUrl" className="text-sm font-medium text-muted-foreground">
                      Banner URL (YouTube trailer URL for hero video, or wide 16:9 image)
                    </label>
                    <input
                      id="bannerUrl"
                      type="text"
                      placeholder="https://youtu.be/... or https://example.com/banner.jpg"
                      className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                      {...register('bannerUrl')}
                    />
                  </div>
                </div>

                {(createAnime.isError || updateAnime.isError) && (
                  <p className="mt-4 text-sm text-destructive">
                    {apiErrorMessage(createAnime.error ?? updateAnime.error,
                      'Something went wrong. Please try again.')}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createAnime.isPending || updateAnime.isPending}
                  className="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-accent disabled:opacity-50"
                >
                  {(createAnime.isPending || updateAnime.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editingAnime ? 'Save Changes' : 'Create Anime'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
