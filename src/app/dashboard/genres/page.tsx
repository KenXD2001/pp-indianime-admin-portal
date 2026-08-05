'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import {
  useGenres,
  useCreateGenre,
  useUpdateGenre,
  useDeleteGenre,
} from '@/features/genres/hooks/use-genres';
import type { Genre } from '@/types';

const genreSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
});
type GenreFormData = z.infer<typeof genreSchema>;

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function GenresPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);

  const { data: genres, isLoading, isError } = useGenres();
  const createGenre = useCreateGenre();
  const updateGenre = useUpdateGenre();
  const deleteGenre = useDeleteGenre();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GenreFormData>({
    resolver: zodResolver(genreSchema),
  });

  const nameValue = watch('name');

  const openCreateModal = () => {
    setEditingGenre(null);
    reset({ name: '', slug: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (genre: Genre) => {
    setEditingGenre(genre);
    reset({ name: genre.name, slug: genre.slug });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingGenre(null);
    reset();
  };

  const onSubmit = (data: GenreFormData) => {
    if (editingGenre) {
      updateGenre.mutate(
        { id: editingGenre.id, data },
        {
          onSuccess: () => {
            alert('Genre updated successfully.');
            closeModal();
          },
          onError: (err: any) => {
            alert(err?.response?.data?.message || 'Failed to update genre.');
          },
        }
      );
    } else {
      createGenre.mutate(data, {
        onSuccess: () => {
          alert('Genre created successfully.');
          closeModal();
        },
        onError: (err: any) => {
          alert(err?.response?.data?.message || 'Failed to create genre.');
        },
      });
    }
  };

  const handleDelete = (genre: Genre) => {
    if (window.confirm(`Delete genre "${genre.name}"? This cannot be undone.`)) {
      deleteGenre.mutate(genre.id, {
        onSuccess: () => alert('Genre deleted successfully.'),
        onError: (err: any) => {
          alert(err?.response?.data?.message || 'Failed to delete genre.');
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Genres</h1>
          <p className="text-muted-foreground">Manage anime genre categories.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Genre
        </button>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-400">Failed to load genres. Please try again.</p>
          </div>
        ) : !genres || genres.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No genres found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Name</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Slug</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Anime Count</th>
                  <th className="pb-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {genres.map((genre) => (
                  <tr
                    key={genre.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4 text-card-foreground">{genre.name}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                      {genre.slug}
                    </td>
                    <td className="py-3 pr-4 text-card-foreground">
                      {genre._count?.anime ?? 0}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(genre)}
                          className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(genre)}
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
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/60" onClick={closeModal} />
          <div className="relative z-10 w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-card-foreground">
              {editingGenre ? 'Edit Genre' : 'Add Genre'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-muted-foreground">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="e.g. Action"
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  {...register('name', {
                    onChange: (e) => {
                      if (!editingGenre) {
                        setValue('slug', slugify(e.target.value), { shouldValidate: true });
                      }
                    },
                  })}
                />
                {errors.name && (
                  <p className="text-sm text-red-400">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="slug" className="text-sm font-medium text-muted-foreground">
                  Slug
                </label>
                <input
                  id="slug"
                  type="text"
                  placeholder="e.g. action"
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  {...register('slug')}
                />
                {errors.slug && (
                  <p className="text-sm text-red-400">{errors.slug.message}</p>
                )}
              </div>

              {(createGenre.isError || updateGenre.isError) && (
                <p className="text-sm text-red-400">
                  {(createGenre.error as any)?.response?.data?.message ||
                    (updateGenre.error as any)?.response?.data?.message ||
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
                  disabled={createGenre.isPending || updateGenre.isPending}
                  className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {(createGenre.isPending || updateGenre.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editingGenre ? 'Save Changes' : 'Create Genre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
