import { useEffect, useState } from 'react';
import {
  Lock,
  Unlock,
  ChevronLeft,
  Calendar,
  MapPin,
  Music,
  Quote,
  Loader2,
  Sparkles,
  Check,
  ArrowRight,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { GlassCard, Button, StatusBadge, TextArea } from '@/components/ui';
import {
  getEffectiveStatus,
  MOOD_EMOJIS,
  type CapsuleWithDetails,
} from '@/types';
import type { Page } from '@/navigation';

type UnlockPhase = 'locked' | 'questions' | 'compare' | 'revealed' | 'reflection' | 'opened';

export function CapsuleDetailPage({
  capsuleId,
  onNavigate,
}: {
  capsuleId: string;
  onNavigate: (page: Page, capsuleId?: string) => void;
}) {
  const [capsule, setCapsule] = useState<CapsuleWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<UnlockPhase>('locked');
  const [presentAnswers, setPresentAnswers] = useState<Record<string, string>>({});
  const [reflection, setReflection] = useState('');
  const [growthScore, setGrowthScore] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    (async () => {
      const c = await api.getCapsule(capsuleId);
      if (!c) {
        setLoading(false);
        return;
      }
      setCapsule(c);
      const status = getEffectiveStatus(c);
      if (status === 'opened') {
        setPhase('opened');
      } else if (status === 'ready') {
        setPhase('questions');
      } else {
        setPhase('locked');
      }
      if (c.reflection) {
        setReflection(c.reflection.content);
        setGrowthScore(c.reflection.growth_score);
      }
      setLoading(false);
    })();
  }, [capsuleId]);

  // Countdown timer
  useEffect(() => {
    if (!capsule) return;
    const update = () => {
      const now = new Date();
      const unlock = new Date(capsule.unlock_date + 'T00:00:00');
      const diff = unlock.getTime() - now.getTime();
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0 });
        return;
      }
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [capsule]);

  const handleDelete = async () => {
    if (!capsule) return;
    if (!confirm('Are you sure you want to delete this capsule? This cannot be undone.')) return;
    await api.deleteCapsule(capsule.id);
    onNavigate('vault');
  };

  const handleSubmitAnswers = async () => {
    if (!capsule) return;
    const unanswered = capsule.questions.filter((q) => !presentAnswers[q.id]?.trim());
    if (unanswered.length > 0) {
      setError('Please answer all questions to continue.');
      return;
    }
    setError(null);
    setSubmitting(true);
    const { error: saveError } = await api.savePresentResponses(capsule.id, {
      responses: capsule.questions.map((q) => ({
        question_id: q.id,
        answer: presentAnswers[q.id].trim(),
      })),
    });
    setSubmitting(false);
    if (saveError) {
      setError(saveError);
      return;
    }
    setPhase('compare');
  };

  const handleReveal = () => {
    setPhase('revealed');
  };

  const handleSaveReflection = async () => {
    if (!capsule) return;
    if (!reflection.trim()) {
      setError('Please write a reflection before saving.');
      return;
    }
    setSubmitting(true);
    const { error: refError } = await api.createReflection({
      capsule_id: capsule.id,
      content: reflection.trim(),
      growth_score: growthScore,
    });
    if (refError) {
      setError(refError);
      setSubmitting(false);
      return;
    }
    const { error: markError } = await api.markCapsuleOpened(capsule.id);
    setSubmitting(false);
    if (markError) {
      setError(markError);
      return;
    }
    setPhase('opened');
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!capsule) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <p className="text-slate-400">Capsule not found.</p>
        <Button variant="secondary" onClick={() => onNavigate('vault')} className="mt-4">
          Back to Vault
        </Button>
      </div>
    );
  }

  const status = getEffectiveStatus(capsule);

  // ===== LOCKED SCREEN =====
  if (phase === 'locked') {
    return (
      <div className="mx-auto max-w-2xl space-y-6 fade-in">
        <BackButton onNavigate={onNavigate} />

        <GlassCard className="overflow-hidden p-8 text-center">
          <div className="mx-auto mb-6 inline-flex rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-500/10 p-6 pulse-glow">
            <Lock className="h-12 w-12 text-indigo-400" />
          </div>

          <div className="mb-2 text-sm font-semibold tracking-[0.3em] text-indigo-300">
            MEMORY SEALED
          </div>

          <h1 className="mb-4 font-display text-3xl font-bold text-slate-100">{capsule.title}</h1>

          <div className="mb-6 flex items-center justify-center gap-2">
            <StatusBadge status="locked" />
            {capsule.category && (
              <span className="rounded-full bg-navy-700/50 px-3 py-1 text-xs text-slate-400">
                {capsule.category}
              </span>
            )}
          </div>

          {/* Countdown */}
          <div className="mb-6 grid grid-cols-4 gap-3">
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Mins', value: countdown.mins },
              { label: 'Secs', value: countdown.secs },
            ].map((u) => (
              <div key={u.label} className="rounded-xl bg-navy-900/50 p-4">
                <p className="font-display text-2xl font-bold text-indigo-300 sm:text-3xl">
                  {String(u.value).padStart(2, '0')}
                </p>
                <p className="text-xs text-slate-500">{u.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Created {new Date(capsule.created_at).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1.5">
              <Unlock className="h-4 w-4" />
              Opens {new Date(capsule.unlock_date + 'T00:00:00').toLocaleDateString()}
            </span>
          </div>
        </GlassCard>

        <DeleteButton onDelete={handleDelete} />
      </div>
    );
  }

  // ===== QUESTIONS PHASE =====
  if (phase === 'questions') {
    return (
      <div className="mx-auto max-w-2xl space-y-6 fade-in">
        <BackButton onNavigate={onNavigate} />

        <GlassCard className="p-8 text-center">
          <div className="mx-auto mb-6 inline-flex rounded-3xl bg-gradient-to-br from-violet-500/20 to-indigo-500/10 p-6 pulse-glow">
            <Sparkles className="h-12 w-12 text-violet-400" />
          </div>
          <h1 className="mb-2 font-display text-2xl font-bold text-slate-100">
            A message from your past self is waiting.
          </h1>
          <p className="text-slate-400">
            Before revealing the memory, answer the same questions you answered when you created
            this capsule.
          </p>
        </GlassCard>

        <GlassCard className="space-y-5 p-6">
          <h2 className="text-lg font-semibold text-slate-200">Questions for Future Me</h2>
          {capsule.questions.map((q, idx) => (
            <div key={q.id} className="rounded-xl border border-indigo-400/15 bg-navy-900/40 p-4">
              <p className="mb-3 text-sm font-medium text-indigo-200">
                {idx + 1}. {q.question_text}
              </p>
              <textarea
                value={presentAnswers[q.id] ?? ''}
                onChange={(e) =>
                  setPresentAnswers({ ...presentAnswers, [q.id]: e.target.value })
                }
                placeholder="Your answer today..."
                rows={3}
                className="w-full rounded-lg border border-indigo-400/10 bg-navy-950/40 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-400/40 resize-none"
              />
            </div>
          ))}

          {error && (
            <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <Button onClick={handleSubmitAnswers} disabled={submitting} size="lg" className="w-full">
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Compare Past & Present
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </GlassCard>
      </div>
    );
  }

  // ===== COMPARE PHASE =====
  if (phase === 'compare') {
    const pastResponses = capsule.responses.filter((r) => r.response_type === 'past');
    const presentResponses = capsule.responses.filter((r) => r.response_type === 'present');

    return (
      <div className="mx-auto max-w-3xl space-y-6 fade-in">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-slate-100">
            <span className="gradient-text">Past Me</span> vs <span className="gradient-text">Present Me</span>
          </h1>
          <p className="mt-2 text-slate-400">
            See how your answers have changed since you locked this capsule.
          </p>
        </div>

        {capsule.questions.map((q, idx) => {
          const past = pastResponses.find((r) => r.question_id === q.id);
          const present = presentResponses.find((r) => r.question_id === q.id);
          return (
            <GlassCard key={q.id} className="p-6 fade-in-up" >
              <div style={{ animationDelay: `${idx * 0.1}s` }}>
                <p className="mb-4 text-sm font-medium text-indigo-200">
                  {idx + 1}. {q.question_text}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Past */}
                  <div className="rounded-xl border border-slate-500/20 bg-slate-800/30 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="rounded-lg bg-slate-700/50 px-2 py-0.5 text-xs font-semibold text-slate-300">
                        PAST ME
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(capsule.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{past?.answer ?? '—'}</p>
                  </div>
                  {/* Present */}
                  <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="rounded-lg bg-violet-500/30 px-2 py-0.5 text-xs font-semibold text-violet-200">
                        PRESENT ME
                      </div>
                      <span className="text-xs text-slate-500">Today</span>
                    </div>
                    <p className="text-sm text-slate-100">{present?.answer ?? '—'}</p>
                  </div>
                </div>
              </div>
            </GlassCard>
          );
        })}

        <div className="text-center">
          <Button onClick={handleReveal} size="lg" className="w-full sm:w-auto">
            <Unlock className="h-5 w-5" />
            Reveal My Memory
          </Button>
        </div>
      </div>
    );
  }

  // ===== REVEALED / OPENED PHASE =====
  if (phase === 'revealed' || phase === 'opened') {
    const pastResponses = capsule.responses.filter((r) => r.response_type === 'past');
    const presentResponses = capsule.responses.filter((r) => r.response_type === 'present');

    return (
      <div className="mx-auto max-w-3xl space-y-6 fade-in">
        <BackButton onNavigate={onNavigate} />

        {/* Memory Reveal */}
        <GlassCard className="overflow-hidden p-8 scale-in">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusBadge status="opened" />
              {capsule.category && (
                <span className="rounded-full bg-navy-700/50 px-3 py-1 text-xs text-slate-400">
                  {capsule.category}
                </span>
              )}
            </div>
            <span className="text-xs text-slate-500">
              {new Date(capsule.created_at).toLocaleDateString()}
            </span>
          </div>

          <h1 className="mb-4 font-display text-3xl font-bold text-slate-100">{capsule.title}</h1>

          {capsule.mood && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-navy-700/40 px-3 py-1 text-sm text-slate-300">
              <span>{MOOD_EMOJIS[capsule.mood] ?? ''}</span>
              {capsule.mood}
            </div>
          )}

          {/* Photo */}
          {capsule.photo_url && (
            <div className="mb-4 overflow-hidden rounded-xl">
              <img
                src={capsule.photo_url}
                alt="Memory"
                className="w-full max-h-80 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Message */}
          <div className="mb-6 rounded-xl border border-indigo-400/15 bg-navy-900/40 p-5">
            <p className="whitespace-pre-wrap text-slate-200 leading-relaxed">{capsule.message}</p>
          </div>

          {/* Meta details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {capsule.location && (
              <MetaItem icon={MapPin} label="Location" value={capsule.location} />
            )}
            {capsule.song && (
              <MetaItem icon={Music} label="Song" value={capsule.song} />
            )}
            {capsule.quote && (
              <div className="sm:col-span-2">
                <MetaItem icon={Quote} label="Quote" value={capsule.quote} />
              </div>
            )}
          </div>

          {/* Tags */}
          {capsule.tags && capsule.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {capsule.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-300"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Past vs Present (if opened with comparison) */}
        {presentResponses.length > 0 && (
          <div>
            <h2 className="mb-4 text-lg font-semibold text-slate-200">Past Me vs Present Me</h2>
            <div className="space-y-4">
              {capsule.questions.map((q, idx) => {
                const past = pastResponses.find((r) => r.question_id === q.id);
                const present = presentResponses.find((r) => r.question_id === q.id);
                return (
                  <GlassCard key={q.id} className="p-5">
                    <p className="mb-3 text-sm font-medium text-indigo-200">
                      {idx + 1}. {q.question_text}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-500/20 bg-slate-800/30 p-3">
                        <div className="mb-1.5 text-xs font-semibold text-slate-400">PAST ME</div>
                        <p className="text-sm text-slate-300">{past?.answer ?? '—'}</p>
                      </div>
                      <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3">
                        <div className="mb-1.5 text-xs font-semibold text-violet-300">PRESENT ME</div>
                        <p className="text-sm text-slate-100">{present?.answer ?? '—'}</p>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        )}

        {/* Reflection */}
        {phase === 'revealed' ? (
          <GlassCard className="space-y-5 p-6 fade-in-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-200">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Reflection
            </h2>
            <p className="text-sm text-slate-400">
              How did it feel to meet your past self? Write a reflection and rate your growth.
            </p>
            <TextArea
              label="Your Reflection"
              value={reflection}
              onChange={setReflection}
              placeholder="What has changed? What surprised you? What have you learned?"
              rows={4}
            />
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Growth Score: <span className="text-indigo-300 font-bold">{growthScore}/10</span>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={growthScore}
                onChange={(e) => setGrowthScore(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>1 — Not much growth</span>
                <span>10 — Transformed</span>
              </div>
            </div>
            {error && (
              <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}
            <Button onClick={handleSaveReflection} disabled={submitting} size="lg" className="w-full">
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Save Reflection & Complete
                </>
              )}
            </Button>
          </GlassCard>
        ) : (
          capsule.reflection && (
            <GlassCard className="p-6">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-200">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                Your Reflection
              </h2>
              <div className="mb-3 flex items-center gap-3">
                <span className="text-sm text-slate-400">Growth Score:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <div
                      key={n}
                      className={`h-2 w-4 rounded-full ${
                        n <= capsule.reflection!.growth_score
                          ? 'bg-gradient-to-r from-indigo-500 to-violet-500'
                          : 'bg-navy-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-indigo-300">
                  {capsule.reflection.growth_score}/10
                </span>
              </div>
              <p className="whitespace-pre-wrap text-slate-300">{capsule.reflection.content}</p>
            </GlassCard>
          )
        )}

        <DeleteButton onDelete={handleDelete} />
      </div>
    );
  }

  return null;
}

// ===== Helper Components =====

function BackButton({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <Button variant="ghost" onClick={() => onNavigate('vault')}>
      <ChevronLeft className="h-4 w-4" />
      Back to Vault
    </Button>
  );
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <div className="flex justify-center pt-2">
      <Button variant="danger" size="sm" onClick={onDelete}>
        <Trash2 className="h-4 w-4" />
        Delete Capsule
      </Button>
    </div>
  );
}

function MetaItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-navy-900/30 p-3">
      <Icon className="h-4 w-4 text-indigo-400" />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm text-slate-200">{value}</p>
      </div>
    </div>
  );
}
