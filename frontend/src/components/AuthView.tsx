import { FormEvent, useState } from 'react';
import { Ticket } from 'lucide-react';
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
    <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <Ticket className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-950">
            {mode === 'login' ? 'Sign in to EventPulse' : 'Create your account'}
          </h1>
          <p className="text-sm text-neutral-500">
            {mode === 'login'
              ? 'Enter your credentials to browse and book events.'
              : 'Get started with instant event ticket booking.'}
          </p>
        </div>

        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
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
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-950 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-neutral-700 mb-1.5"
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
                className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-950 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-neutral-700 mb-1.5"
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
                className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-950 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Sign Up'}
            </button>
          </form>
        </section>

        <div className="text-center">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className="text-sm text-neutral-600 hover:text-neutral-950 transition cursor-pointer"
            >
              Don&apos;t have an account?{' '}
              <span className="font-medium text-neutral-950 underline underline-offset-4">
                Create Account
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className="text-sm text-neutral-600 hover:text-neutral-950 transition cursor-pointer"
            >
              Already have an account?{' '}
              <span className="font-medium text-neutral-950 underline underline-offset-4">
                Back to Sign In
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
