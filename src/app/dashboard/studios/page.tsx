'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import {
  useStudios,
  useCreateStudio,
  useUpdateStudio,
  useDeleteStudio,
} from '@/features/studios/hooks/use-studios';
import { apiErrorMessage } from '@/lib/api-error';

const studioSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  logoUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  website: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});
type StudioFormData = z.infer<typeof studioSchema>;

interface Studio {
  id: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  _count?: { anime: number };
}

export default function StudiosPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudio, setEditingStudio] = useState<Studio | null>(null);

  const { data: studios, isLoading, isError } = useStudios();
  const createStudio = useCreateStudio();
  const updateStudio = useUpdateStudio();
  const deleteStudio = useDeleteStudio();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudioFormData>({
    resolver: zodResolver(studioSchema),
  });

  const openCreateModal = () => {
    setEditingStudio(null);
    reset({ name: '', logoUrl: '', website: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (studio: Studio) => {
    setEditingStudio(studio);
    reset({
      name: studio.name,
      logoUrl: studio.logoUrl ?? '',
      website: studio.website ?? '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStudio(null);
    reset();
  };

  const onSubmit = (data: StudioFormData) => {
    const payload = {
      ...data,
      logoUrl: data.logoUrl || undefined,
      website: data.website || undefined,
    };

    if (editingStudio) {
      updateStudio.mutate(
        { id: editingStudio.id, data: payload },
        {
          onSuccess: () => {
            alert('Studio updated successfully.');
            closeModal();
          },
          onError: (error: Error) => {
            alert(apiErrorMessage(error, 'Failed to update studio.'));
          },
        }
      );
    } else {
      createStudio.mutate(payload, {
        onSuccess: () => {
          alert('Studio created successfully.');
          closeModal();
        },
        onError: (error: Error) => {
          alert(apiErrorMessage(error, 'Failed to create studio.'));
        },
      });
    }
  };

  const handleDelete = (studio: Studio) => {
    if (window.confirm(`Delete studio "${studio.name}"? This cannot be undone.`)) {
      deleteStudio.mutate(studio.id, {
        onSuccess: () => alert('Studio deleted successfully.'),
        onError: (error: Error) => {
          alert(apiErrorMessage(error, 'Failed to delete studio.'));
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Studios</h1>
          <p className="text-muted-foreground">Manage animation studios</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-accent disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Studio
        </button>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="text-sm text-destructive">Failed to load studios.</p>
          </div>
        ) : !studios || studios.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No studios found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Name</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Website</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Anime Count</th>
                  <th className="pb-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {studios.map((studio) => (
                  <tr
                    key={studio.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4 text-card-foreground">{studio.name}</td>
                    <td className="py-3 pr-4 text-card-foreground">
                      {studio.website ? (
                        <a
                          href={studio.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-accent hover:underline"
                        >
                          {studio.website}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 pr-4 text-card-foreground">
                      {studio._count?.anime ?? 0}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(studio)}
                          className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-card-foreground"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(studio)}
                          className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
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
              {editingStudio ? 'Edit Studio' : 'Add Studio'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-muted-foreground">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Studio name"
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="logoUrl" className="text-sm font-medium text-muted-foreground">
                  Logo URL
                </label>
                <input
                  id="logoUrl"
                  type="text"
                  placeholder="https://example.com/logo.png"
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                  {...register('logoUrl')}
                />
                {errors.logoUrl && (
                  <p className="text-sm text-destructive">{errors.logoUrl.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="website" className="text-sm font-medium text-muted-foreground">
                  Website
                </label>
                <input
                  id="website"
                  type="text"
                  placeholder="https://example.com"
                  className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                  {...register('website')}
                />
                {errors.website && (
                  <p className="text-sm text-destructive">{errors.website.message}</p>
                )}
              </div>

              {(createStudio.isError || updateStudio.isError) && (
                <p className="text-sm text-destructive">
                  {apiErrorMessage(createStudio.error ?? updateStudio.error,
                    'Something went wrong. Please try again.')}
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
                  disabled={createStudio.isPending || updateStudio.isPending}
                  className="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-accent disabled:opacity-50"
                >
                  {(createStudio.isPending || updateStudio.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editingStudio ? 'Save Changes' : 'Create Studio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
