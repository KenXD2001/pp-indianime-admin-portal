import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export const metadata: Metadata = {
  title: 'INDIANIME — Admin Console',
  description: 'Sign in to the INDIANIME admin console.',
};

const ANIME_BG_URL =
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1600&h=1200&fit=crop';

const USER_PORTAL_URL =
  process.env.NEXT_PUBLIC_USER_PORTAL_URL ?? 'http://localhost:3032';

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-svh overflow-hidden bg-background text-foreground">
      {/* ───────── Left · brand panel (desktop) ───────── */}
      <aside className="relative hidden w-[45%] shrink-0 overflow-hidden lg:flex xl:w-1/2">
        <Image
          src={ANIME_BG_URL}
          alt=""
          fill
          priority
          sizes="(min-width: 1280px) 50vw, 45vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-black/35 to-background" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/45" />

        <div className="relative z-10 flex h-full w-full flex-col justify-between p-10 xl:p-14">
          <p className="font-gang-of-three text-xl tracking-[0.2em] text-white">
            INDIANIME{' '}
            <span className="align-middle text-[10px] font-semibold tracking-[0.34em] text-white/55">
              ADMIN
            </span>
          </p>

          <h1 className="max-w-sm text-4xl font-semibold leading-[1.08] tracking-tight text-white xl:text-5xl">
            The control room for the anime universe.
          </h1>

          <p className="inline-flex items-center gap-2 text-[11px] font-medium text-white/55">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            All systems operational
          </p>
        </div>
      </aside>

      {/* ───────── Right · form panel ───────── */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        {/* Soft ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand/10 blur-3xl"
        />

        <header className="relative z-10 flex h-16 shrink-0 items-center justify-end gap-2 px-5 sm:px-8">
          <a
            href={USER_PORTAL_URL}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Back to site
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
          <ThemeToggle />
        </header>

        <div className="relative z-10 flex flex-1 items-center justify-center px-6 pb-20">
          <div className="w-full max-w-sm animate-fade-in">{children}</div>
        </div>
      </main>
    </div>
  );
}
