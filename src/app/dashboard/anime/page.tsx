import { Plus } from 'lucide-react';

export default function AnimePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Anime</h1>
          <p className="text-muted-foreground">Manage your anime library.</p>
        </div>
        <button className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          Add Anime
        </button>
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-lg font-semibold text-card-foreground">All Anime</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Anime management will be implemented in Phase 5.
        </p>
      </div>
    </div>
  );
}
