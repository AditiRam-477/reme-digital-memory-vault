import { useEffect, useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  Target,
  CheckCircle2,
  Award,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { GlassCard, EmptyState, Button, StatusBadge } from '@/components/ui';
import {
  getEffectiveStatus,
  MOOD_EMOJIS,
  type Capsule,
} from '@/types';
import type { Page } from '@/navigation';

export function ReflectionsPage({
  onNavigate,
}: {
  onNavigate: (page: Page, capsuleId?: string) => void;
}) {
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const c = await api.getCapsules();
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

  const opened = capsules.filter((c) => getEffectiveStatus(c) === 'opened');
  const goals = capsules.filter((c) => c.category === 'Goal');
  const predictions = capsules.filter((c) => c.category === 'Prediction');
  const goalsAchieved = goals.filter((c) => getEffectiveStatus(c) === 'opened');
  const predictionsCompleted = predictions.filter((c) => getEffectiveStatus(c) === 'opened');

  // Fetch reflections data from opened capsules
  const reflectionsData = opened
    .map((c) => {
      const reflection = (c as Capsule & { reflection?: { growth_score: number; content: string } }).reflection;
      return reflection ? { capsule: c, growth_score: reflection.growth_score, content: reflection.content } : null;
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  const avgGrowth =
    reflectionsData.length > 0
      ? reflectionsData.reduce((sum, r) => sum + r.growth_score, 0) / reflectionsData.length
      : 0;

  const stats = [
    {
      label: 'Capsules Opened',
      value: opened.length,
      total: capsules.length,
      icon: CheckCircle2,
      color: 'from-emerald-500/20 to-teal-500/5',
      iconColor: 'text-emerald-400',
    },
    {
      label: 'Goals Achieved',
      value: goalsAchieved.length,
      total: goals.length,
      icon: Target,
      color: 'from-indigo-500/20 to-indigo-500/5',
      iconColor: 'text-indigo-400',
    },
    {
      label: 'Predictions Completed',
      value: predictionsCompleted.length,
      total: predictions.length,
      icon: Award,
      color: 'from-violet-500/20 to-violet-500/5',
      iconColor: 'text-violet-400',
    },
    {
      label: 'Average Growth Score',
      value: `${avgGrowth.toFixed(1)}/10`,
      icon: TrendingUp,
      color: 'from-amber-500/20 to-orange-500/5',
      iconColor: 'text-amber-400',
    },
  ];

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">Reflections</h1>
        <p className="mt-1 text-slate-400">Your journey of growth and self-discovery.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          const percentage = stat.total
            ? Math.round((typeof stat.value === 'number' ? stat.value : 0) / stat.total * 100)
            : null;
          return (
            <GlassCard key={stat.label} className="fade-in-up p-5">
              <div style={{ animationDelay: `${i * 0.1}s` }}>
                <div className={`mb-3 inline-flex rounded-xl bg-gradient-to-br ${stat.color} p-2.5`}>
                  <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                </div>
                <p className="text-3xl font-bold text-slate-100">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
                {percentage !== null && (
                  <div className="mt-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-navy-700">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{percentage}% of {stat.total}</p>
                  </div>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Growth Chart */}
      {reflectionsData.length > 0 && (
        <GlassCard className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-200">Growth Over Time</h2>
          <div className="flex items-end gap-3 overflow-x-auto pb-2" style={{ minHeight: '200px' }}>
            {reflectionsData
              .sort((a, b) => new Date(a.capsule.created_at).getTime() - new Date(b.capsule.created_at).getTime())
              .map((r, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-2" style={{ minWidth: '60px' }}>
                  <span className="text-xs font-bold text-indigo-300">{r.growth_score}</span>
                  <div className="flex w-full items-end justify-center" style={{ height: '140px' }}>
                    <div
                      className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-400 transition-all hover:from-indigo-500 hover:to-violet-300"
                      style={{ height: `${r.growth_score * 10}%` }}
                    />
                  </div>
                  <span className="truncate text-xs text-slate-500" style={{ maxWidth: '60px' }}>
                    {new Date(r.capsule.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
          </div>
        </GlassCard>
      )}

      {/* Reflection List */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-200">Opened Capsules</h2>
        {opened.length === 0 ? (
          <GlassCard className="p-8">
            <EmptyState
              icon={Sparkles}
              title="No reflections yet"
              message="Open your first capsule to start reflecting on your journey."
              action={
                <Button onClick={() => onNavigate('vault')}>
                  Go to Vault
                  <ArrowRight className="h-4 w-4" />
                </Button>
              }
            />
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {opened.map((c, i) => {
              const reflection = (c as Capsule & { reflection?: { growth_score: number; content: string } }).reflection;
              return (
                <GlassCard
                  key={c.id}
                  hover
                  className="fade-in-up p-5"
                  onClick={() => onNavigate('capsule', c.id)}
                >
                  <div style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <StatusBadge status="opened" />
                          {c.mood && (
                            <span className="text-xs text-slate-500">
                              {MOOD_EMOJIS[c.mood] ?? ''} {c.mood}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-slate-100">{c.title}</h3>
                      </div>
                      {reflection && (
                        <div className="text-right">
                          <p className="text-2xl font-bold text-indigo-300">{reflection.growth_score}</p>
                          <p className="text-xs text-slate-500">growth</p>
                        </div>
                      )}
                    </div>
                    {reflection && (
                      <p className="line-clamp-2 text-sm text-slate-400">{reflection.content}</p>
                    )}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
