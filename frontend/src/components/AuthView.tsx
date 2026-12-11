import { FormEvent, useState } from 'react';
import { Calendar, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import { loginRequest, registerRequest } from '../lib/api';
import type { User } from '../types/api';

interface AuthViewProps {
  onAuthenticated: (user: User, token: string) => void;
}

export function AuthView({ onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result =
        mode === 'login'
          ? await loginRequest(email, password)
          : await registerRequest(name, email, password);
      onAuthenticated(result.user, result.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top_left,_rgba(99,102,241,0.22),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(236,72,153,0.16),_transparent_50%)] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Hero Panel */}
        <section className="space-y-6 text-left px-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Live Events & Instant Passes
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Reserve unforgettable{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
              live experiences
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Discover concerts, conferences, sports finals, and theatre shows.
            Book seats atomically in real time and manage your digital passes effortlessly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur-sm">
              <Ticket className="h-5 w-5 text-indigo-400 mb-2" />
              <p className="text-sm font-semibold text-white">Atomic Seats</p>
              <p className="text-xs text-slate-400 mt-0.5">Zero double-booking guarantees</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur-sm">
              <Calendar className="h-5 w-5 text-pink-400 mb-2" />
              <p className="text-sm font-semibold text-white">Smart Filters</p>
              <p className="text-xs text-slate-400 mt-0.5">Search by date, venue & price</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur-sm">
              <ShieldCheck className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="text-sm font-semibold text-white">Easy Refunds</p>
              <p className="text-xs text-slate-400 mt-0.5">Cancel before event start time</p>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="rounded-3xl border border-slate-800/80 bg-slate-900/85 p-6 sm:p-8 shadow-2xl shadow-indigo-950/40 backdrop-blur-xl">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {mode === 'login'
                ? 'Sign in to browse upcoming events and book tickets.'
                : 'Join EventPulse in seconds to start reserving seats.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800 pt-5 text-center">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
              >
                New to EventPulse? Create Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
              >
                Already have an account? Back to Sign In
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
