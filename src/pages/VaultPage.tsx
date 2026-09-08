import { useEffect, useState, useMemo } from 'react';
import {
  Search,
  Lock,
  Unlock,
  TrendingUp,
  Package,
  Loader2,
  Calendar,
  MapPin,
  Music,
} from 'lucide-react';
import { api } from '@/lib/api';
import { GlassCard, StatusBadge, EmptyState, Button } from '@/components/ui';
import {
  getEffectiveStatus,
  MOOD_EMOJIS,
  type Capsule,
  type CapsuleStatus,
} from '@/types';
import type { Page } from '@/navigation';

export function VaultPage({
  onNavigate,
}: {
  onNavigate: (page: Page, capsuleId?: string) => void;
}) {
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CapsuleStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    (async () => {
      const c = await api.getCapsules();
      setCapsules(c);
      setLoading(false);
    })();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(capsules.map((c) => c.category).filter(Boolean) as string[]);
    return ['all', ...Array.from(set)];
  }, [capsules]);

  const filtered = useMemo(() => {
    return capsules.filter((c) => {
      const matchesSearch =
        search === '' ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        (c.tags ?? []).some((t) => t.toLowerCase().includes(search.toLowerCase()));
      const status = getEffectiveStatus(c);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      const matchesCategory =
        categoryFilter === 'all' || c.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [capsules, search, statusFilter, categoryFilter]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">My Vault</h1>
        <p className="mt-1 text-slate-400">
          {capsules.length} capsule{capsules.length !== 1 ? 's' : ''} in your vault
        </p>
      </div>

      {/* Search + Filters */}
      {capsules.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or tag..."
              className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 py-2.5 pl-11 pr-4 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'locked', 'ready', 'opened'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-2 text-sm font-medium capitalize transition-all ${
                  statusFilter === s
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white'
                    : 'glass-light text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Capsules Grid */}
      {filtered.length === 0 ? (
        <GlassCard className="p-8">
          {capsules.length === 0 ? (
            <EmptyState
              icon={Package}
              title="Your vault is empty"
              message="Create your first time capsule to start preserving memories for your future self."
              action={
                <Button onClick={() => onNavigate('create')}>
                  Create Capsule
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Search}
              title="No capsules found"
              message="Try adjusting your search or filters."
            />
          )}
        </GlassCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c, i) => {
            const status = getEffectiveStatus(c);
            return (
              <GlassCard
                key={c.id}
                hover
                className="fade-in-up p-5"
                onClick={() => onNavigate('capsule', c.id)}
              >
                <div
                  style={{ animationDelay: `${i * 0.05}s` }}
                  className="mb-3 flex items-start justify-between gap-3"
                >
                  <h3 className="font-semibold text-slate-100 line-clamp-1">{c.title}</h3>
                  <StatusBadge status={status} />
                </div>

                {/* Mood + Category */}
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {c.mood && (
                    <span className="rounded-full bg-navy-700/40 px-2.5 py-1 text-xs text-slate-400">
                      {MOOD_EMOJIS[c.mood] ?? ''} {c.mood}
                    </span>
                  )}
                  {c.category && (
                    <span className="rounded-full bg-navy-700/40 px-2.5 py-1 text-xs text-slate-400">
                      {c.category}
                    </span>
                  )}
                </div>

                {/* Tags */}
                {c.tags && c.tags.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {c.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-300"
                      >
                        #{t}
                      </span>
                    ))}
                    {c.tags.length > 3 && (
                      <span className="text-xs text-slate-500">+{c.tags.length - 3}</span>
                    )}
                  </div>
                )}

                {/* Meta */}
                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Created {new Date(c.created_at).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    Unlocks {new Date(c.unlock_date + 'T00:00:00').toLocaleDateString()}
                  </div>
                  {c.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {c.location}
                    </div>
                  )}
                  {c.song && (
                    <div className="flex items-center gap-1.5">
                      <Music className="h-3.5 w-3.5" />
                      {c.song}
                    </div>
                  )}
                </div>

                {/* Status icon */}
                <div className="mt-4 flex items-center justify-between border-t border-indigo-400/10 pt-3">
                  <span className="text-xs text-slate-500">
                    {status === 'ready' ? 'Ready to open' : status === 'opened' ? 'Opened' : 'Sealed'}
                  </span>
                  {status === 'ready' ? (
                    <Unlock className="h-4 w-4 text-violet-400" />
                  ) : status === 'opened' ? (
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-500" />
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
