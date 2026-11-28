'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Save } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useUpdateProfile, useUpdatePassword } from '@/features/users/hooks/use-users';
import { apiErrorMessage } from '@/lib/api-error';

const profileSchema = z.object({
  displayName: z.string().optional(),
  username: z.string().min(3, 'Username must be at least 3 characters'),
});
type ProfileFormData = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user } = useAuthStore();
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdatePassword();

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    values: {
      displayName: user?.displayName ?? '',
      username: user?.username ?? '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onProfileSubmit = (data: ProfileFormData) => {
    updateProfile.mutate(data, {
      onSuccess: () => {
        alert('Profile updated successfully.');
      },
    });
  };

  const onPasswordSubmit = (data: PasswordFormData) => {
    updatePassword.mutate(
      { currentPassword: data.currentPassword, newPassword: data.newPassword },
      {
        onSuccess: () => {
          alert('Password updated successfully.');
          resetPassword();
        },
        onError: (err: Error) => {
          alert(apiErrorMessage(err, 'Failed to update password. Please try again.'));
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings.</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-card-foreground">Account Info</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This information is read-only. Use the forms below to update your account.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Email</p>
            <p className="text-sm text-card-foreground">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Role</p>
            <p className="text-sm text-card-foreground">{user?.role}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-card-foreground">Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your display name and username.
        </p>
        <form onSubmit={handleSubmitProfile(onProfileSubmit)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-muted-foreground">
                Username
              </label>
              <input
                id="username"
                type="text"
                className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                {...registerProfile('username')}
              />
              {profileErrors.username && (
                <p className="text-sm text-destructive">{profileErrors.username.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="displayName" className="text-sm font-medium text-muted-foreground">
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                placeholder="Optional"
                className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                {...registerProfile('displayName')}
              />
            </div>
          </div>

          {updateProfile.isError && (
            <p className="text-sm text-destructive">
              {apiErrorMessage(updateProfile.error, 'Failed to update profile.')}
            </p>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-accent disabled:opacity-50"
            >
              {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <Save className="h-4 w-4" />
              Save Profile
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-card-foreground">Change Password</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ensure your account stays secure with a strong password.
        </p>
        <form onSubmit={handleSubmitPassword(onPasswordSubmit)} className="mt-4 space-y-4">
          <div className="space-y-2">
            <label htmlFor="currentPassword" className="text-sm font-medium text-muted-foreground">
              Current Password
            </label>
            <input
              id="currentPassword"
              type="password"
              className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
              {...registerPassword('currentPassword')}
            />
            {passwordErrors.currentPassword && (
              <p className="text-sm text-destructive">{passwordErrors.currentPassword.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="newPassword" className="text-sm font-medium text-muted-foreground">
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                {...registerPassword('newPassword')}
              />
              {passwordErrors.newPassword && (
                <p className="text-sm text-destructive">{passwordErrors.newPassword.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-muted-foreground">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25"
                {...registerPassword('confirmPassword')}
              />
              {passwordErrors.confirmPassword && (
                <p className="text-sm text-destructive">{passwordErrors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={updatePassword.isPending}
              className="flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-accent disabled:opacity-50"
            >
              {updatePassword.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <Save className="h-4 w-4" />
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
