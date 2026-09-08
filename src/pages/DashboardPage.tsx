import { useEffect, useState } from 'react';
import {
  Lock,
  Unlock,
  Package,
  TrendingUp,
  Clock,
  ArrowRight,
  Sparkles,
  Loader2,
  Calendar,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { GlassCard, Button, StatusBadge, EmptyState } from '@/components/ui';
import { getEffectiveStatus, type Capsule, type DashboardStats } from '@/types';
import type { Page } from '@/navigation';

function getCountdown(unlockDate: string): { days: number; hours: number; mins: number } {
  const now = new Date();
  const unlock = new Date(unlockDate + 'T00:00:00');
  const diff = unlock.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, mins: 0 };
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
  };
}

export function DashboardPage({ onNavigate }: { onNavigate: (page: Page, capsuleId?: string) => void }) {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, c] = await Promise.all([api.getDashboardStats(), api.getCapsules()]);
      setStats(s);
      setCapsules(c);
      setLoading(false);
    })();
  }, []);

  const readyCapsules = capsules.filter((c) => getEffectiveStatus(c) === 'ready');
  const lockedCapsules = capsules
    .filter((c) => getEffectiveStatus(c) === 'locked')
    .sort((a, b) => new Date(a.unlock_date).getTime() - new Date(b.unlock_date).getTime());
  const nextCapsule = lockedCapsules[0] ?? readyCapsules[0] ?? null;

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Capsules',
      value: stats?.total ?? 0,
      icon: Package,
      color: 'from-indigo-500/20 to-indigo-500/5',
      iconColor: 'text-indigo-400',
    },
    {
      label: 'Locked',
      value: stats?.locked ?? 0,
      icon: Lock,
      color: 'from-slate-500/20 to-slate-500/5',
      iconColor: 'text-slate-400',
    },
    {
      label: 'Ready to Open',
      value: stats?.ready ?? 0,
      icon: Unlock,
      color: 'from-violet-500/20 to-violet-500/5',
      iconColor: 'text-violet-400',
    },
    {
      label: 'Opened',
      value: stats?.opened ?? 0,
      icon: TrendingUp,
      color: 'from-emerald-500/20 to-emerald-500/5',
      iconColor: 'text-emerald-400',
    },
  ];

  return (
    <div className="space-y-8 fade-in">
      {/* Welcome */}
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">
          Welcome back, <span className="gradient-text">{profile?.display_name ?? 'Explorer'}</span>
        </h1>
        <p className="mt-1 text-slate-400">
          {readyCapsules.length > 0
            ? `You have ${readyCapsules.length} capsule${readyCapsules.length > 1 ? 's' : ''} ready to open.`
            : 'Your memories are safely locked away. Create a new capsule to capture this moment.'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={stat.label} className="fade-in-up p-5" >
              <div style={{ animationDelay: `${i * 0.1}s` }} className={`mb-3 inline-flex rounded-xl bg-gradient-to-br ${stat.color} p-2.5`}>
                <Icon className={`h-5 w-5 ${stat.iconColor}`} />
              </div>
              <p className="text-3xl font-bold text-slate-100">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
            </GlassCard>
          );
        })}
      </div>

      {/* Next Capsule + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Next Capsule */}
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-slate-200">Next Capsule</h2>
          {nextCapsule ? (
            <NextCapsuleCard capsule={nextCapsule} onOpen={() => onNavigate('capsule', nextCapsule.id)} />
          ) : (
            <GlassCard className="p-8">
              <EmptyState
                icon={Sparkles}
                title="No capsules yet"
                message="Create your first time capsule and lock a moment for your future self."
                action={
                  <Button onClick={() => onNavigate('create')}>
                    Create Your First Capsule
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                }
              />
            </GlassCard>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-200">Quick Actions</h2>
          <div className="space-y-3">
            <GlassCard hover className="p-5" onClick={() => onNavigate('create')}>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/10 p-2.5">
                  <Sparkles className="h-5 w-5 text-indigo-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-200">Create Capsule</p>
                  <p className="text-xs text-slate-500">Lock a new memory</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </div>
            </GlassCard>

            <GlassCard hover className="p-5" onClick={() => onNavigate('vault')}>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/10 p-2.5">
                  <Package className="h-5 w-5 text-violet-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-200">My Vault</p>
                  <p className="text-xs text-slate-500">Browse all capsules</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </div>
            </GlassCard>

            <GlassCard hover className="p-5" onClick={() => onNavigate('timeline')}>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 p-2.5">
                  <Clock className="h-5 w-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-200">Timeline</p>
                  <p className="text-xs text-slate-500">Your journey in order</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Ready capsules */}
      {readyCapsules.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-200">Ready to Open</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {readyCapsules.map((c) => (
              <GlassCard key={c.id} hover className="p-5" onClick={() => onNavigate('capsule', c.id)}>
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="font-semibold text-slate-100">{c.title}</h3>
                  <StatusBadge status="ready" />
                </div>
                <p className="text-xs text-slate-500">Created {new Date(c.created_at).toLocaleDateString()}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NextCapsuleCard({ capsule, onOpen }: { capsule: Capsule; onOpen: () => void }) {
  const [countdown, setCountdown] = useState(getCountdown(capsule.unlock_date));
  const status = getEffectiveStatus(capsule);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdown(capsule.unlock_date));
    }, 60000);
    return () => clearInterval(interval);
  }, [capsule.unlock_date]);

  return (
    <GlassCard className="overflow-hidden p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-3 flex items-center gap-2">
            <StatusBadge status={status} />
            {capsule.category && (
              <span className="rounded-full bg-navy-700/50 px-2.5 py-1 text-xs text-slate-400">
                {capsule.category}
              </span>
            )}
          </div>
          <h3 className="mb-2 font-display text-2xl font-bold text-slate-100">{capsule.title}</h3>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Created {new Date(capsule.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="hidden shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/10 p-4 text-center sm:block">
          {status === 'ready' ? (
            <Unlock className="h-8 w-8 text-violet-400" />
          ) : (
            <Lock className="h-8 w-8 text-indigo-400" />
          )}
        </div>
      </div>

      {/* Countdown */}
      {status === 'locked' ? (
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { label: 'Days', value: countdown.days },
            { label: 'Hours', value: countdown.hours },
            { label: 'Minutes', value: countdown.mins },
          ].map((unit) => (
            <div key={unit.label} className="rounded-xl bg-navy-900/50 p-3 text-center">
              <p className="font-display text-2xl font-bold text-indigo-300">{unit.value}</p>
              <p className="text-xs text-slate-500">{unit.label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/10 p-4 text-center">
          <p className="text-violet-200">A message from your past self is waiting.</p>
        </div>
      )}

      <div className="mt-6">
        <Button onClick={onOpen} variant={status === 'ready' ? 'primary' : 'secondary'} className="w-full">
          {status === 'ready' ? 'Open Capsule' : 'View Capsule'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </GlassCard>
  );
}
