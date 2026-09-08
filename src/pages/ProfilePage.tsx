import { useState, useEffect } from 'react';
import { User, Mail, Calendar, Loader2, Check, Edit2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { GlassCard, Button, Input } from '@/components/ui';
import type { Page } from '@/navigation';
import type { Capsule } from '@/types';
import { getEffectiveStatus } from '@/types';

export function ProfilePage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const { profile, refreshProfile, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [stats, setStats] = useState({ total: 0, opened: 0 });

  useEffect(() => {
    setDisplayName(profile?.display_name ?? '');
  }, [profile]);

  useEffect(() => {
    (async () => {
      const capsules = await api.getCapsules();
      const opened = capsules.filter((c) => getEffectiveStatus(c) === 'opened').length;
      setStats({ total: capsules.length, opened });
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await api.updateProfile(displayName.trim() || 'User');
    await refreshProfile();
    setSaving(false);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!profile) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">Profile</h1>
        <p className="mt-1 text-slate-400">Manage your account and see your stats.</p>
      </div>

      {/* Profile Card */}
      <GlassCard className="p-6 sm:p-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          {/* Avatar */}
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-3xl font-bold text-white shadow-lg shadow-indigo-500/30">
            {(profile.display_name ?? '?')[0]?.toUpperCase()}
          </div>

          <div className="flex-1 text-center sm:text-left">
            {editing ? (
              <div className="space-y-3">
                <Input
                  label="Display Name"
                  value={displayName}
                  onChange={setDisplayName}
                  placeholder="Your name"
                />
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={saving} size="sm">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    Save
                  </Button>
                  <Button variant="ghost" onClick={() => { setEditing(false); setDisplayName(profile.display_name); }} size="sm">
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-2 sm:justify-start">
                  <h2 className="font-display text-2xl font-bold text-slate-100">{profile.display_name}</h2>
                  <button
                    onClick={() => setEditing(true)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-white/5 hover:text-indigo-300"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  {saved && (
                    <span className="text-xs text-emerald-400 fade-in">Saved!</span>
                  )}
                </div>
              </>
            )}

            <div className="mt-4 space-y-2 text-sm text-slate-400">
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <Calendar className="h-4 w-4 text-indigo-400" />
                Member since {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <GlassCard className="p-5 text-center">
          <p className="text-3xl font-bold text-indigo-300">{stats.total}</p>
          <p className="mt-1 text-sm text-slate-400">Total Capsules</p>
        </GlassCard>
        <GlassCard className="p-5 text-center">
          <p className="text-3xl font-bold text-emerald-300">{stats.opened}</p>
          <p className="mt-1 text-sm text-slate-400">Capsules Opened</p>
        </GlassCard>
      </div>

      {/* Actions */}
      <GlassCard className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-300">Quick Links</h3>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => onNavigate('vault')}>
            My Vault
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('timeline')}>
            Timeline
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('reflections')}>
            Reflections
          </Button>
          <Button variant="danger" onClick={signOut}>
            Sign Out
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
