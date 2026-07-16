'use client';
import { useAuthStore } from '@/stores/auth-store';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings.</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-lg font-semibold text-card-foreground">Profile</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Email</p>
            <p className="text-sm text-card-foreground">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Username</p>
            <p className="text-sm text-card-foreground">{user?.username}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Display Name</p>
            <p className="text-sm text-card-foreground">{user?.displayName || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Role</p>
            <p className="text-sm text-card-foreground">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
