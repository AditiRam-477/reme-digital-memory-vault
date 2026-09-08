import { useEffect, useState } from 'react';
import {
  Clock,
  Lock,
  Unlock,
  TrendingUp,
  Loader2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { api } from '@/lib/api';
import { GlassCard, StatusBadge, EmptyState, Button } from '@/components/ui';
import {
  getEffectiveStatus,
  MOOD_EMOJIS,
  type Capsule,
} from '@/types';
import type { Page } from '@/navigation';

export function TimelinePage({
  onNavigate,
}: {
  onNavigate: (page: Page, capsuleId?: string) => void;
}) {
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const c = await api.getCapsules();
      // Sort chronologically by creation date
      c.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      setCapsules(c);
      setLoading(false);
    })();
  }, []);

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
        <h1 className="font-display text-3xl font-bold text-slate-100">Timeline</h1>
        <p className="mt-1 text-slate-400">Your capsules in the order they were created.</p>
      </div>

      {capsules.length === 0 ? (
        <GlassCard className="p-8">
          <EmptyState
            icon={Clock}
            title="Your timeline is empty"
            message="Create capsules to build your timeline and watch your journey unfold."
            action={
              <Button onClick={() => onNavigate('create')}>
                Create Capsule
              </Button>
            }
          />
        </GlassCard>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-indigo-500/40 via-violet-500/30 to-transparent sm:left-1/2" />

          <div className="space-y-6">
            {capsules.map((c, i) => {
              const status = getEffectiveStatus(c);
              const isLeft = i % 2 === 0;
              const StatusIcon =
                status === 'opened' ? TrendingUp : status === 'ready' ? Unlock : Lock;

              return (
                <div
                  key={c.id}
                  className={`relative flex items-start gap-6 fade-in-up ${
                    isLeft ? 'sm:flex-row' : 'sm:flex-row-reverse'
                  }`}
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  {/* Dot */}
                  <div className="absolute left-4 top-5 z-10 -translate-x-1/2 sm:left-1/2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                        status === 'opened'
                          ? 'border-emerald-400/40 bg-emerald-500/20'
                          : status === 'ready'
                          ? 'border-violet-400/40 bg-violet-500/20'
                          : 'border-indigo-400/30 bg-navy-800'
                      }`}
                    >
                      <StatusIcon className={`h-4 w-4 ${
                        status === 'opened' ? 'text-emerald-400' : status === 'ready' ? 'text-violet-400' : 'text-indigo-400'
                      }`} />
                    </div>
                  </div>

                  {/* Spacer for desktop */}
                  <div className="hidden flex-1 sm:block" />

                  {/* Card */}
                  <div className="flex-1 pl-12 sm:pl-0">
                    <GlassCard
                      hover
                      className="p-5"
                      onClick={() => onNavigate('capsule', c.id)}
                    >
                      {/* Date */}
                      <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(c.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>

                      <div className="mb-2 flex items-start justify-between gap-3">
                        <h3 className="font-semibold text-slate-100">{c.title}</h3>
                        <StatusBadge status={status} />
                      </div>

                      {/* Status-aware content */}
                      {status === 'locked' ? (
                        <p className="text-sm text-slate-500">
                          Unlocks {new Date(c.unlock_date + 'T00:00:00').toLocaleDateString()}
                        </p>
                      ) : status === 'ready' ? (
                        <p className="text-sm text-violet-300">
                          A message from your past self is waiting...
                        </p>
                      ) : (
                        <p className="line-clamp-2 text-sm text-slate-400">{c.message}</p>
                      )}

                      {/* Meta */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {c.mood && (
                          <span className="text-xs text-slate-500">
                            {MOOD_EMOJIS[c.mood] ?? ''} {c.mood}
                          </span>
                        )}
                        {c.category && (
                          <span className="rounded-full bg-navy-700/40 px-2 py-0.5 text-xs text-slate-400">
                            {c.category}
                          </span>
                        )}
                        {c.tags && c.tags.length > 0 && (
                          <span className="text-xs text-slate-500">
                            {c.tags.map((t) => `#${t}`).join(' ')}
                          </span>
                        )}
                      </div>
                    </GlassCard>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
