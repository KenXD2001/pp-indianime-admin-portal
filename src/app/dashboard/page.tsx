import { DashboardStats } from '@/features/dashboard/components/dashboard-stats';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to the PP Indianime admin panel.</p>
      </div>
      <DashboardStats />
    </div>
  );
}
