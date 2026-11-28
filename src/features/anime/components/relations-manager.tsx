'use client';

import { useState } from 'react';
import { Link2, Loader2, Search, Trash2, X } from 'lucide-react';
import {
  useAnimeList,
  useAnimeRelations,
  useSetRelations,
} from '../hooks/use-anime';
import Image from 'next/image';
import { apiErrorMessage } from '@/lib/api-error';
import type { Anime, AnimeRelation, RelationInput, RelationType } from '@/types';

const RELATION_OPTIONS: { value: RelationType; label: string }[] = [
  { value: 'SEQUEL', label: 'Sequel' },
  { value: 'PREQUEL', label: 'Prequel' },
  { value: 'SIDE_STORY', label: 'Side Story' },
  { value: 'MOVIE', label: 'Movie' },
  { value: 'OVA', label: 'OVA' },
  { value: 'ONA', label: 'ONA' },
  { value: 'SPECIAL', label: 'Special' },
  { value: 'SPIN_OFF', label: 'Spin-off' },
  { value: 'SUMMARY', label: 'Summary' },
  { value: 'OTHER', label: 'Other' },
];

function card(r: AnimeRelation) {
  return r.relatedAnime ?? r.anime ?? null;
}

function Thumb({ url, title }: { url: string | null; title: string }) {
  if (url) {
    return (
      <Image
        src={url}
        alt={title}
        width={40}
        height={56}
        className="h-14 w-10 flex-shrink-0 rounded-md object-cover"
      />
    );
  }
  return (
    <div className="flex h-14 w-10 flex-shrink-0 items-center justify-center rounded-md bg-white/5 text-[10px] text-muted-foreground">
      ?
    </div>
  );
}

export function RelationsManager({ animeId }: { animeId: string }) {
  const { data: relations = [], isLoading } = useAnimeRelations(animeId);
  const setRelations = useSetRelations();

  const [search, setSearch] = useState('');
  const [relation, setRelation] = useState<RelationType>('MOVIE');
  const [order, setOrder] = useState(1);
  const [pending, setPending] = useState<Anime | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const outgoing = relations.filter((r) => r.direction !== 'incoming');
  const incoming = relations.filter((r) => r.direction === 'incoming');

  const { data: searchData, isFetching } = useAnimeList(
    { search: search.trim(), page: 1, limit: 6, isPublished: 'true' },
    search.trim().length >= 2,
  );
  const matches = (searchData?.anime ?? []).filter(
    (a) =>
      a.id !== animeId &&
      !outgoing.some((r) => card(r)?.id === a.id),
  );

  const persist = async (next: AnimeRelation[]) => {
    setError(null);
    setSaving(true);
    try {
      const payload: RelationInput[] = next.map((r, index) => ({
        relatedAnimeId: card(r)!.id,
        relation: r.relation,
        order: index,
      }));
      await setRelations.mutateAsync({ id: animeId, relations: payload });
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to update relations.'));
    } finally {
      setSaving(false);
    }
  };

  const addPending = async () => {
    if (!pending) return;
    const base: AnimeRelation = {
      id: `tmp-${pending.id}`,
      relation,
      order,
      relatedAnime: {
        id: pending.id,
        title: pending.title,
        posterUrl: pending.posterUrl,
        bannerUrl: pending.bannerUrl,
        format: pending.format,
        type: pending.type,
        seasonYear: pending.seasonYear,
        releaseDate: pending.releaseDate,
        averageRating: pending.averageRating,
        totalEpisodes: pending.totalEpisodes,
        status: pending.status,
        countryOfOrigin: pending.countryOfOrigin,
      },
    };
    await persist([...outgoing, base]);
    setPending(null);
    setSearch('');
    setOrder(outgoing.length + 2);
  };

  const removeRelation = (id: string) =>
    persist(outgoing.filter((r) => r.id !== id));

  return (
    <div className="space-y-3 rounded-md border border-input bg-secondary/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Link2 className="h-4 w-4" />
          Relations (franchise chain)
        </label>
        {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      <p className="text-xs text-muted-foreground">
        Links are shown to viewers as the chronological order of the franchise,
        e.g. series &rarr; movie &rarr; sequel.
      </p>

      {isLoading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" /> Loading relations...
        </div>
      ) : (
        <>
          {/* Outgoing relations (editable) */}
          {outgoing.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No outgoing relations yet. Link this entry to its franchise.
            </p>
          ) : (
            <ul className="space-y-2">
              {outgoing.map((r) => {
                const c = card(r)!;
                return (
                  <li
                    key={r.id}
                    className="flex items-center gap-3 rounded-md border border-input bg-card p-2"
                  >
                    <Thumb url={c.posterUrl} title={c.title} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {c.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {[c.format, c.seasonYear, c.averageRating != null
                          ? `${c.averageRating.toFixed(1)}★`
                          : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <span className="rounded bg-brand/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-brand">
                      {r.relation.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      #{r.order}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRelation(r.id)}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove relation to ${c.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Incoming relations (read-only) */}
          {incoming.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Referenced by
              </p>
              <ul className="space-y-1.5">
                {incoming.map((r) => {
                  const c = card(r)!;
                  return (
                    <li
                      key={r.id}
                      className="flex items-center gap-3 rounded-md border border-dashed border-input p-2"
                    >
                      <Thumb url={c.posterUrl} title={c.title} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-foreground/80">{c.title}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {r.relation.replace('_', ' ')} · #{r.order}
                        </p>
                      </div>
                      <span className="rounded bg-white/5 px-2 py-0.5 text-[9px] font-semibold uppercase text-muted-foreground">
                        referenced
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Add relation */}
          <div className="space-y-2 border-t border-input pt-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPending(null);
                }}
                placeholder="Search anime to link..."
                className="h-9 w-full rounded-md border border-input bg-secondary pl-9 pr-3 text-sm text-foreground placeholder-muted-foreground focus:border-brand/60 focus:outline-none focus:ring-1 focus:ring-brand/25"
              />
              {search.trim().length >= 2 && !pending && (
                <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border border-input bg-popover p-1 shadow-xl">
                  {isFetching ? (
                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" /> Searching...
                    </div>
                  ) : matches.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-muted-foreground">
                      No matching anime found.
                    </p>
                  ) : (
                    matches.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setPending(a);
                          setSearch(a.title);
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent"
                      >
                        <Thumb url={a.posterUrl} title={a.title} />
                        <span className="min-w-0">
                          <span className="block truncate text-sm text-foreground">
                            {a.title}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {[a.format, a.seasonYear].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {pending && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-md border border-brand/30 bg-brand/10 py-1 pl-1 pr-2">
                  <Thumb url={pending.posterUrl} title={pending.title} />
                  <span className="max-w-40 truncate text-xs text-foreground">
                    {pending.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPending(null);
                      setSearch('');
                    }}
                    className="rounded p-1 text-muted-foreground hover:text-foreground"
                    aria-label="Clear selection"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value as RelationType)}
                  className="h-8 rounded-md border border-input bg-secondary px-2 text-xs text-foreground"
                  aria-label="Relation type"
                >
                  {RELATION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(Math.max(0, Number(e.target.value) || 0))}
                  className="h-8 w-16 rounded-md border border-input bg-secondary px-2 text-xs text-foreground"
                  aria-label="Watch order"
                  title="Watch order (ascending)"
                />

                <button
                  type="button"
                  onClick={addPending}
                  disabled={saving}
                  className="h-8 rounded-md bg-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-accent disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            )}

            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        </>
      )}
    </div>
  );
}
