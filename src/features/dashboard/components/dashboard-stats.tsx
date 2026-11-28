'use client';
import { useDashboardStats } from '../hooks/use-dashboard';

export function DashboardStats() {
  const { data: stats, isLoading, error } = useDashboardStats();

  const statCards = [
    { title: 'Total Anime', value: stats?.totalAnime, description: 'All anime entries' },
    { title: 'Published', value: stats?.publishedAnime, description: 'Published anime' },
    { title: 'Total Episodes', value: stats?.totalEpisodes, description: 'All episodes' },
    { title: 'Published Eps', value: stats?.totalPublishedEpisodes, description: 'Published episodes' },
    { title: 'Total Users', value: stats?.totalUsers, description: 'Registered users' },
    { title: 'Total Seasons', value: stats?.totalSeasons, description: 'All seasons' },
    { title: 'Genres', value: stats?.totalGenres, description: 'Genre categories' },
    { title: 'Studios', value: stats?.totalStudios, description: 'Animation studios' },
  ];

  if (error) {
    return (
      <div className="rounded-md border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
        Failed to load dashboard stats.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat) => (
        <div key={stat.title} className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
          <div className="mt-2 text-2xl font-bold text-card-foreground">
            {isLoading ? (
              <div className="h-8 w-16 animate-pulse rounded bg-secondary" />
            ) : (
              stat.value ?? '—'
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
        </div>
      ))}
    </div>
  );
}
