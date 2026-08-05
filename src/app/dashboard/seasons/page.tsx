'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Loader2, ChevronDown } from 'lucide-react';
import { useAnimeList } from '@/features/anime/hooks/use-anime';
import {
  useSeasons,
  useCreateSeason,
  useUpdateSeason,
  useDeleteSeason,
} from '@/features/seasons/hooks/use-seasons';
import { FileUpload } from '@/components/file-upload';
import type { Season } from '@/types';

const seasonSchema = z.object({
  title: z.string().optional(),
  synopsis: z.string().optional(),
  seasonPeriod: z.string().optional(),
  seasonYear: z.string().optional(),
  trailerUrl: z.string().optional(),
});
type SeasonFormData = z.infer<typeof seasonSchema>;

const PERIODS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'] as const;

function formatSeasonDisplay(season: Season): string {
  const order = season.order;
  const title = season.title;
  if (title) {
    return `Season ${order}: ${title}`;
  }
  return `Season ${order}`;
}

export default function SeasonsPage() {
  const [selectedAnimeId, setSelectedAnimeId] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const { data: animeData, isLoading: animeLoading } = useAnimeList();
  const { data: seasons, isLoading: seasonsLoading } = useSeasons(selectedAnimeId);
  const createSeason = useCreateSeason();
  const updateSeason = useUpdateSeason();
  const deleteSeason = useDeleteSeason();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SeasonFormData>({
    resolver: zodResolver(seasonSchema),
  });

  const animeList = animeData?.anime ?? [];
  const selectedAnime = animeList.find((a) => a.id === selectedAnimeId);

  const openCreateModal = () => {
    setEditingSeason(null);
    setPosterUrl(null);
    reset({ title: '', synopsis: '', seasonPeriod: '', seasonYear: '', trailerUrl: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (season: Season) => {
    setEditingSeason(season);
    setPosterUrl(season.posterUrl ?? null);
    reset({
      title: season.title ?? '',
      synopsis: season.synopsis ?? '',
      seasonPeriod: season.seasonPeriod ?? '',
      seasonYear: season.seasonYear?.toString() ?? '',
      trailerUrl: season.trailerUrl ?? '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSeason(null);
    setPosterUrl(null);
    reset();
  };

  const onSubmit = (data: SeasonFormData) => {
    const payload = {
      title: data.title || undefined,
      synopsis: data.synopsis || undefined,
      seasonPeriod: data.seasonPeriod || undefined,
      seasonYear: data.seasonYear ? Number(data.seasonYear) : undefined,
      posterUrl: posterUrl || undefined,
      trailerUrl: data.trailerUrl || undefined,
    };
    if (editingSeason) {
      updateSeason.mutate(
        { id: editingSeason.id, data: payload },
        { onSuccess: () => closeModal() }
      );
    } else {
      createSeason.mutate(
        { animeId: selectedAnimeId, data: payload },
        { onSuccess: () => closeModal() }
      );
    }
  };

  const handleDelete = (season: Season) => {
    const display = formatSeasonDisplay(season);
    if (window.confirm(`Delete "${display}"? This cannot be undone.`)) {
      deleteSeason.mutate(season.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Seasons</h1>
          <p className="text-muted-foreground">Manage anime seasons with posters and trailers.</p>
        </div>
        <button
          onClick={openCreateModal}
          disabled={!selectedAnimeId}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Season
        </button>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Select Anime</label>
            <div className="relative">
              <select
                value={selectedAnimeId}
                onChange={(e) => setSelectedAnimeId(e.target.value)}
                className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">
                  {animeLoading ? 'Loading anime...' : 'Choose an anime...'}
                </option>
                {animeList.map((anime) => (
                  <option key={anime.id} value={anime.id}>
                    {anime.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {!selectedAnimeId && (
            <p className="text-sm text-muted-foreground">
              Select an anime to view its seasons.
            </p>
          )}

          {selectedAnimeId && (
            <>
              {seasonsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !seasons || seasons.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-muted-foreground">No seasons found for this anime.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Season</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Period</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Year</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Poster</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Trailer</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Episodes</th>
                        <th className="pb-3 text-right font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {seasons.map((season) => (
                        <tr
                          key={season.id}
                          className="border-b border-border last:border-0"
                        >
                          <td className="py-3 pr-4 text-card-foreground font-medium">
                            {formatSeasonDisplay(season)}
                          </td>
                          <td className="py-3 pr-4 text-card-foreground">
                            {season.seasonPeriod ?? '—'}
                          </td>
                          <td className="py-3 pr-4 text-card-foreground">
                            {season.seasonYear ?? '—'}
                          </td>
                          <td className="py-3 pr-4">
                            {season.posterUrl ? (
                              <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                                Set
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            {season.trailerUrl ? (
                              <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                                Set
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-card-foreground">
                            {season._count?.episodes ?? 0}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => openEditModal(season)}
                                className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(season)}
                                className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400"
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
              )}
            </>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/60" onClick={closeModal} />
          <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-card-foreground">
              {editingSeason ? 'Edit Season' : 'Add Season'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium text-muted-foreground">
                  Title <span className="text-xs text-muted-foreground">(optional for Season 1)</span>
                </label>
                <input
                  id="title"
                  type="text"
                  placeholder={editingSeason ? `Season ${editingSeason.order}` : 'e.g., Final Season'}
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  {...register('title')}
                />
                {errors.title && (
                  <p className="text-sm text-red-400">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="synopsis" className="text-sm font-medium text-muted-foreground">
                  Synopsis
                </label>
                <textarea
                  id="synopsis"
                  rows={3}
                  placeholder="Optional synopsis"
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  {...register('synopsis')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="seasonPeriod" className="text-sm font-medium text-muted-foreground">
                    Period
                  </label>
                  <div className="relative">
                    <select
                      id="seasonPeriod"
                      className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      {...register('seasonPeriod')}
                    >
                      <option value="">Select period</option>
                      {PERIODS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="seasonYear" className="text-sm font-medium text-muted-foreground">
                    Year
                  </label>
                  <input
                    id="seasonYear"
                    type="number"
                    placeholder="e.g. 2024"
                    className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    {...register('seasonYear')}
                  />
                </div>
              </div>

              <FileUpload
                accept="image/*"
                folder="posters"
                label="Season Poster"
                currentUrl={posterUrl}
                onUploadComplete={(url) => setPosterUrl(url)}
                onDelete={() => setPosterUrl(null)}
                maxSizeMB={10}
              />

              <div className="space-y-2">
                <label htmlFor="trailerUrl" className="text-sm font-medium text-muted-foreground">
                  Trailer URL <span className="text-xs text-muted-foreground">(YouTube link)</span>
                </label>
                <input
                  id="trailerUrl"
                  type="url"
                  placeholder="https://youtu.be/..."
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  {...register('trailerUrl')}
                />
              </div>

              {(createSeason.isError || updateSeason.isError) && (
                <p className="text-sm text-red-400">
                  {(createSeason.error as any)?.response?.data?.message ||
                    (updateSeason.error as any)?.response?.data?.message ||
                    'Something went wrong. Please try again.'}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSeason.isPending || updateSeason.isPending}
                  className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {(createSeason.isPending || updateSeason.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editingSeason ? 'Save Changes' : 'Create Season'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
