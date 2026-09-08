import { useState } from 'react';
import { Mail, Lock, User, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Button, Input, AuroraBackground } from '@/components/ui';

export function AuthPage() {
  const { refreshProfile } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === 'register') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        setLoading(false);
        return;
      }
      const { error: regError } = await api.register({
        email,
        password,
        displayName: displayName || email.split('@')[0],
      });
      if (regError) {
        setError(regError);
        setLoading(false);
      } else {
        const { error: loginError } = await api.login({ email, password });
        if (loginError) {
          setError(loginError);
          setLoading(false);
        } else {
          await refreshProfile();
        }
      }
    } else {
      const { error: loginError } = await api.login({ email, password });
      if (loginError) {
        setError(loginError);
        setLoading(false);
      } else {
        await refreshProfile();
      }
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AuroraBackground />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Logo / Title */}
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center justify-center gap-2">
              <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-3 shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight">
              <span className="gradient-text">RE:ME</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Lock a moment. Meet your future self.
            </p>
          </div>

          {/* Auth Card */}
          <div className="glass rounded-3xl p-8 fade-in-up">
            {/* Tab Toggle */}
            <div className="mb-6 flex gap-2 rounded-xl bg-navy-900/60 p-1">
              <button
                onClick={() => { setMode('login'); setError(null); }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => { setMode('register'); setError(null); }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  mode === 'register'
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="relative">
                  <User className="absolute left-3.5 top-[42px] h-5 w-5 text-slate-500" />
                  <div className="pl-1">
                    <Input
                      label="Display Name"
                      value={displayName}
                      onChange={setDisplayName}
                      placeholder="Your name"
                    />
                  </div>
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-3.5 top-[42px] h-5 w-5 text-slate-500" />
                <div className="pl-1">
                  <Input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-[42px] h-5 w-5 text-slate-500" />
                <div className="pl-1">
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Enter Your Vault' : 'Create Account'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              {mode === 'login' ? (
                <>
                  New to RE:ME?{' '}
                  <button
                    onClick={() => { setMode('register'); setError(null); }}
                    className="text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    onClick={() => { setMode('login'); setError(null); }}
                    className="text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Login here
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
