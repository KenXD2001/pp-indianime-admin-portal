'use client';
import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus, Pencil, Trash2, Loader2, ChevronDown, ToggleLeft, ToggleRight,
  Upload, FileVideo, Subtitles as SubtitlesIcon, RefreshCw, Check, AlertTriangle,
  X,
} from 'lucide-react';
import { useAnimeList } from '@/features/anime/hooks/use-anime';
import { useSeasons } from '@/features/seasons/hooks/use-seasons';
import {
  useEpisodes,
  useCreateEpisode,
  useUpdateEpisode,
  useDeleteEpisode,
  useToggleEpisodePublish,
} from '@/features/episodes/hooks/use-episodes';
import { usePresignedUpload, useDeleteFile, useAddSubtitle, useRemoveSubtitle } from '@/hooks/use-uploads';
import { FileUpload } from '@/components/file-upload';
import type { Episode } from '@/types';
import apiClient from '@/services/api';

const episodeSchema = z.object({
  episodeNumber: z.string().min(1, 'Episode number is required'),
  title: z.string().min(1, 'Title is required'),
  synopsis: z.string().optional(),
  duration: z.string().optional(),
});
type EpisodeFormData = z.infer<typeof episodeSchema>;

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-yellow-500/10 text-yellow-400',
  PROCESSING: 'bg-blue-500/10 text-blue-400',
  COMPLETED: 'bg-green-500/10 text-green-400',
  FAILED: 'bg-red-500/10 text-red-400',
};

function formatDuration(seconds: number | null) {
  if (!seconds) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function EpisodesPage() {
  const [selectedAnimeId, setSelectedAnimeId] = useState('');
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
  const [uploadingEpisodeId, setUploadingEpisodeId] = useState<string | null>(null);
  const [processingEpisodeId, setProcessingEpisodeId] = useState<string | null>(null);
  const [expandedEpisodeId, setExpandedEpisodeId] = useState<string | null>(null);

  const { data: animeData, isLoading: animeLoading } = useAnimeList();
  const { data: seasons, isLoading: seasonsLoading } = useSeasons(selectedAnimeId);
  const { data: episodes, isLoading: episodesLoading } = useEpisodes(selectedSeasonId);
  const createEpisode = useCreateEpisode();
  const updateEpisode = useUpdateEpisode();
  const deleteEpisode = useDeleteEpisode();
  const togglePublish = useToggleEpisodePublish();
  const presignedUpload = usePresignedUpload();
  const deleteFileMutation = useDeleteFile();
  const addSubtitle = useAddSubtitle();
  const removeSubtitle = useRemoveSubtitle();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EpisodeFormData>({
    resolver: zodResolver(episodeSchema),
  });

  const animeList = animeData?.anime ?? [];

  const handleAnimeChange = (value: string) => {
    setSelectedAnimeId(value);
    setSelectedSeasonId('');
  };

  const openCreateModal = () => {
    setEditingEpisode(null);
    reset({ episodeNumber: '1', title: '', synopsis: '', duration: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (episode: Episode) => {
    setEditingEpisode(episode);
    reset({
      episodeNumber: String(episode.episodeNumber),
      title: episode.title,
      synopsis: episode.synopsis ?? '',
      duration: episode.duration?.toString() ?? '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEpisode(null);
    reset();
  };

  const onSubmit = (data: EpisodeFormData) => {
    const payload = {
      episodeNumber: Number(data.episodeNumber),
      title: data.title,
      synopsis: data.synopsis || undefined,
      duration: data.duration ? Number(data.duration) : undefined,
    };
    if (editingEpisode) {
      updateEpisode.mutate(
        { id: editingEpisode.id, data: payload },
        { onSuccess: () => closeModal() }
      );
    } else {
      createEpisode.mutate(
        { seasonId: selectedSeasonId, data: payload },
        { onSuccess: () => closeModal() }
      );
    }
  };

  const handleDelete = (episode: Episode) => {
    if (window.confirm(`Delete episode ${episode.episodeNumber}: "${episode.title}"? This cannot be undone.`)) {
      deleteEpisode.mutate(episode.id);
    }
  };

  const handleTogglePublish = (episode: Episode) => {
    togglePublish.mutate(episode.id);
  };

  const handleVideoUpload = async (episodeId: string, file: File) => {
    setUploadingEpisodeId(episodeId);
    try {
      const result = await presignedUpload.mutateAsync({ file, folder: 'original' });
      await triggerProcessing(episodeId, result.publicUrl);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Video upload failed. Please try again.');
    } finally {
      setUploadingEpisodeId(null);
    }
  };

  const handleVideoUrlReady = async (episodeId: string, videoUrl: string) => {
    setUploadingEpisodeId(episodeId);
    try {
      await triggerProcessing(episodeId, videoUrl);
    } catch (err) {
      console.error('Processing trigger failed:', err);
    } finally {
      setUploadingEpisodeId(null);
    }
  };

  const triggerProcessing = async (episodeId: string, videoUrl: string) => {
    setProcessingEpisodeId(episodeId);
    try {
      await apiClient.post(
        `/api/v1/episodes/${episodeId}/process`,
        { videoUrl },
      );
    } catch (err) {
      console.error('Processing trigger failed:', err);
      alert('Failed to trigger video processing. The upload succeeded but processing could not start.');
    } finally {
      setProcessingEpisodeId(null);
    }
  };

  const handleThumbnailUpload = async (episodeId: string, url: string) => {
    updateEpisode.mutate({
      id: episodeId,
      data: { thumbnailUrl: url },
    });
  };

  const handleSubtitleUpload = async (episodeId: string, file: File) => {
    const lang = prompt('Enter subtitle language code (e.g., en, hi, ja):');
    if (!lang) return;
    const label = prompt('Enter subtitle label (e.g., English, Hindi):') || lang;
    try {
      const result = await presignedUpload.mutateAsync({ file, folder: 'subtitles' });
      await addSubtitle.mutateAsync({
        episodeId,
        data: { language: lang, label, fileUrl: result.publicUrl },
      });
    } catch (err) {
      console.error('Subtitle upload failed:', err);
      alert('Subtitle upload failed.');
    }
  };

  const handleRemoveSubtitle = (episodeId: string, subtitleId: string) => {
    removeSubtitle.mutate({ episodeId, subtitleId });
  };

  const refetchEpisodes = useCallback(() => {
    apiClient.get(`/api/v1/seasons/${selectedSeasonId}/episodes`);
  }, [selectedSeasonId]);

  useEffect(() => {
    if (!selectedSeasonId) return;
    const hasProcessing = episodes?.some((ep) =>
      ep.processingStatus === 'PROCESSING' || ep.processingStatus === 'PENDING'
    );
    if (!hasProcessing) return;

    const interval = setInterval(() => {
      refetchEpisodes();
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedSeasonId, episodes, refetchEpisodes]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Episodes</h1>
          <p className="text-muted-foreground">Manage episodes, upload videos, and track processing status.</p>
        </div>
        <button
          onClick={openCreateModal}
          disabled={!selectedSeasonId}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Episode
        </button>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Select Anime</label>
              <div className="relative">
                <select
                  value={selectedAnimeId}
                  onChange={(e) => handleAnimeChange(e.target.value)}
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

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Select Season</label>
              <div className="relative">
                <select
                  value={selectedSeasonId}
                  onChange={(e) => setSelectedSeasonId(e.target.value)}
                  disabled={!selectedAnimeId}
                  className="w-full appearance-none rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value="">
                    {!selectedAnimeId
                      ? 'Select anime first...'
                      : seasonsLoading
                        ? 'Loading seasons...'
                        : 'Choose a season...'}
                  </option>
                  {seasons?.map((season) => (
                    <option key={season.id} value={season.id}>
                      {season.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          </div>

          {!selectedSeasonId && (
            <p className="text-sm text-muted-foreground">
              {selectedAnimeId
                ? 'Select a season to view its episodes.'
                : 'Select an anime and season to view episodes.'}
            </p>
          )}

          {selectedSeasonId && (
            <>
              {episodesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !episodes || episodes.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-muted-foreground">No episodes found for this season.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">#</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Title</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Duration</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Status</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Published</th>
                        <th className="pb-3 text-right font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {episodes.map((episode) => {
                        const isExpanded = expandedEpisodeId === episode.id;
                        const isUploading = uploadingEpisodeId === episode.id;
                        const isProcessing = processingEpisodeId === episode.id;
                        return (
                          <EpisodeRow
                            key={episode.id}
                            episode={episode}
                            isExpanded={isExpanded}
                            isUploading={isUploading}
                            isProcessing={isProcessing}
                            onToggleExpand={() => setExpandedEpisodeId(isExpanded ? null : episode.id)}
                            onEdit={() => openEditModal(episode)}
                            onTogglePublish={() => handleTogglePublish(episode)}
                            onDelete={() => handleDelete(episode)}
                            onVideoUpload={(file) => handleVideoUpload(episode.id, file)}
                            onVideoUrlReady={(url) => handleVideoUrlReady(episode.id, url)}
                            onThumbnailUpload={(url) => handleThumbnailUpload(episode.id, url)}
                            onSubtitleUpload={(file) => handleSubtitleUpload(episode.id, file)}
                            onRemoveSubtitle={(subtitleId) => handleRemoveSubtitle(episode.id, subtitleId)}
                            onTriggerProcessing={() => {
                              if (episode.season?.anime) {
                                triggerProcessing(episode.id, `original/${episode.id}/original.mp4`);
                              }
                            }}
                          />
                        );
                      })}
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
          <div className="relative z-10 w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-card-foreground">
              {editingEpisode ? 'Edit Episode' : 'Add Episode'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="episodeNumber" className="text-sm font-medium text-muted-foreground">
                    Episode #
                  </label>
                  <input
                    id="episodeNumber"
                    type="number"
                    min={1}
                    placeholder="1"
                    className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    {...register('episodeNumber')}
                  />
                  {errors.episodeNumber && (
                    <p className="text-sm text-red-400">{errors.episodeNumber.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="duration" className="text-sm font-medium text-muted-foreground">
                    Duration (seconds)
                  </label>
                  <input
                    id="duration"
                    type="number"
                    min={0}
                    placeholder="e.g. 1440"
                    className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    {...register('duration')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium text-muted-foreground">
                  Title
                </label>
                <input
                  id="title"
                  type="type"
                  placeholder="Episode title"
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

              {(createEpisode.isError || updateEpisode.isError) && (
                <p className="text-sm text-red-400">
                  {(createEpisode.error as any)?.response?.data?.message ||
                    (updateEpisode.error as any)?.response?.data?.message ||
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
                  disabled={createEpisode.isPending || updateEpisode.isPending}
                  className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {(createEpisode.isPending || updateEpisode.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editingEpisode ? 'Save Changes' : 'Create Episode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface EpisodeRowProps {
  episode: Episode;
  isExpanded: boolean;
  isUploading: boolean;
  isProcessing: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onTogglePublish: () => void;
  onDelete: () => void;
  onVideoUpload: (file: File) => void;
  onVideoUrlReady: (url: string) => void;
  onThumbnailUpload: (url: string) => void;
  onSubtitleUpload: (file: File) => void;
  onRemoveSubtitle: (subtitleId: string) => void;
  onTriggerProcessing: () => void;
}

function EpisodeRow({
  episode,
  isExpanded,
  isUploading,
  isProcessing,
  onToggleExpand,
  onEdit,
  onTogglePublish,
  onDelete,
  onVideoUpload,
  onVideoUrlReady,
  onThumbnailUpload,
  onSubtitleUpload,
  onRemoveSubtitle,
  onTriggerProcessing,
}: EpisodeRowProps) {
  const videoInputRef = useState<React.RefObject<HTMLInputElement | null>>(() => ({ current: null }))[0];
  const subtitleInputRef = useState<React.RefObject<HTMLInputElement | null>>(() => ({ current: null }))[0];

  return (
    <>
      <tr className="border-b border-border">
        <td className="py-3 pr-4 text-card-foreground">{episode.episodeNumber}</td>
        <td className="py-3 pr-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleExpand}
              className="text-card-foreground hover:text-blue-400"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
            <span className="text-card-foreground">{episode.title}</span>
          </div>
        </td>
        <td className="py-3 pr-4 text-card-foreground">
          {formatDuration(episode.duration)}
        </td>
        <td className="py-3 pr-4">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[episode.processingStatus] ?? 'bg-gray-500/10 text-gray-400'}`}>
            {episode.processingStatus === 'PROCESSING' && <Loader2 className="h-3 w-3 animate-spin" />}
            {episode.processingStatus === 'COMPLETED' && <Check className="h-3 w-3" />}
            {episode.processingStatus === 'FAILED' && <AlertTriangle className="h-3 w-3" />}
            {episode.processingStatus}
          </span>
        </td>
        <td className="py-3 pr-4">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
              episode.isPublished
                ? 'bg-green-500/10 text-green-400'
                : 'bg-gray-500/10 text-gray-400'
            }`}
          >
            {episode.isPublished ? 'Published' : 'Draft'}
          </span>
        </td>
        <td className="py-3 text-right">
          <div className="flex items-center justify-end gap-1">
            <button
              onClick={onToggleExpand}
              className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
              title="Expand"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
            <button
              onClick={onEdit}
              className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
              title="Edit"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={onTogglePublish}
              className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
              title={episode.isPublished ? 'Unpublish' : 'Publish'}
            >
              {episode.isPublished ? (
                <ToggleRight className="h-4 w-4 text-green-400" />
              ) : (
                <ToggleLeft className="h-4 w-4" />
              )}
            </button>
            <button
              onClick={onDelete}
              className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td colSpan={6} className="border-b border-border bg-secondary/30 px-6 py-4">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-card-foreground">Video</h4>
                <FileUpload
                  accept="video/*"
                  folder="original"
                  label="Upload Video File"
                  currentUrl={episode.assets?.length ? episode.assets[0].playlistUrl : null}
                  onUploadComplete={(url) => onVideoUrlReady(url)}
                  maxSizeMB={2048}
                />
                {episode.processingStatus === 'PENDING' && !episode.assets?.length && (
                  <button
                    onClick={onTriggerProcessing}
                    disabled={isProcessing}
                    className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isProcessing ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                    Trigger Processing
                  </button>
                )}
                {episode.assets && episode.assets.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Available Qualities:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {episode.assets.map((asset) => (
                        <span
                          key={asset.id}
                          className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400"
                        >
                          {asset.quality}p
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-card-foreground">Thumbnail</h4>
                <FileUpload
                  accept="image/*"
                  folder="thumbnails"
                  label="Upload Thumbnail"
                  currentUrl={episode.thumbnailUrl}
                  onUploadComplete={onThumbnailUpload}
                  maxSizeMB={10}
                />
              </div>

              <div className="space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-card-foreground">
                    <SubtitlesIcon className="mr-1 inline h-4 w-4" />
                    Subtitles
                  </h4>
                  <button
                    type="button"
                    onClick={() => subtitleInputRef.current?.click()}
                    className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-3 w-3" />
                    Add Subtitle
                  </button>
                </div>
                {episode.subtitles && episode.subtitles.length > 0 ? (
                  <div className="space-y-1.5">
                    {episode.subtitles.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center gap-3 rounded-md border border-border bg-secondary/50 px-3 py-2"
                      >
                        <SubtitlesIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-foreground">{sub.label}</p>
                          <p className="text-xs text-muted-foreground">{sub.language}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveSubtitle(sub.id)}
                          className="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-400"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No subtitles uploaded yet.</p>
                )}
              </div>
            </div>

            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onVideoUpload(file);
                e.target.value = '';
              }}
            />
            <input
              ref={subtitleInputRef}
              type="file"
              accept=".srt,.vtt,.ass,.sub"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onSubtitleUpload(file);
                e.target.value = '';
              }}
            />
          </td>
        </tr>
      )}
    </>
  );
}
