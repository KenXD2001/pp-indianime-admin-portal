'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { User } from '@/types';
import {
  LayoutDashboard,
  Film,
  Clapperboard,
  ListVideo,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Tags,
  Building2,
} from 'lucide-react';
import { useLogout } from '@/features/auth/hooks/use-auth';
import { ThemeToggle } from '@/components/theme-toggle';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Anime', href: '/dashboard/anime', icon: Film },
  { name: 'Seasons', href: '/dashboard/seasons', icon: Clapperboard },
  { name: 'Episodes', href: '/dashboard/episodes', icon: ListVideo },
  { name: 'Genres', href: '/dashboard/genres', icon: Tags },
  { name: 'Studios', href: '/dashboard/studios', icon: Building2 },
  { name: 'Users', href: '/dashboard/users', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

interface SidebarProps {
  user: User;
}

function SidebarNav({ user, onLogout }: { user: User; onLogout: () => void }) {
  const pathname = usePathname();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const initials = user.displayName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || user.username.slice(0, 2).toUpperCase();

  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-sidebar">
      <div className="flex h-14 shrink-0 items-center border-b border-border px-4">
        <Link href="/dashboard" className="flex items-center gap-2" aria-label="INDIANIME Admin — dashboard">
          <span className="font-gang-of-three text-base tracking-[0.18em] text-sidebar-foreground">
            INDIANIME
          </span>
          <span className="rounded border border-brand/40 bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-brand-accent">
            Admin
          </span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <item.icon className={cn('h-4 w-4 shrink-0 transition-colors', isActive && 'text-brand')} />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-2">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-xs font-medium text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
              {initials}
            </div>
            <div className="flex flex-col items-start text-left">
              <span className="text-sm leading-tight text-sidebar-foreground">{user.displayName || user.username}</span>
              <span className="text-xs leading-tight text-muted-foreground">{user.email}</span>
            </div>
          </button>
          {userMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
              <div className="absolute bottom-full left-2 right-2 z-50 mb-1 rounded-md border border-border bg-popover py-1 shadow-lg">
                <Link
                  href="/dashboard/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
                <hr className="border-border" />
                <button
                  onClick={() => { setUserMenuOpen(false); onLogout(); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ user }: SidebarProps) {
  const logoutMutation = useLogout();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="hidden md:flex">
        <SidebarNav user={user} onLogout={() => logoutMutation.mutate()} />
      </div>

      <div className="md:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed left-4 top-3 z-50 rounded-md p-2 text-foreground hover:bg-accent"
        >
          <Menu className="h-5 w-5" />
        </button>
        {mobileOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
            <div className="fixed inset-y-0 left-0 z-50 w-64">
              <div className="relative h-full">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="absolute right-2 top-3 z-50 rounded-md p-2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
                <SidebarNav user={user} onLogout={() => logoutMutation.mutate()} />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
