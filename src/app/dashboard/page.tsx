import { DashboardStats } from '@/features/dashboard/components/dashboard-stats';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">INDIANIME operations console — catalog, episodes and community at a glance.</p>
      </div>
      <DashboardStats />
    </div>
  );
}
