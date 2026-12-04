'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Loader2, AlertCircle, Lock } from 'lucide-react';

export function AdminLoginForm({
  authMode,
}: {
  authMode: 'supabase' | 'local';
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error signing in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-[#dce4ec] bg-white p-8 shadow-sm space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-lg bg-[#102C46] p-1.5 shrink-0">
          <Image
            src="/images/cradr-logo.svg"
            alt="CRADR Logo"
            width={48}
            height={48}
            className="h-full w-full"
          />
        </div>
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C46]">
            CRADR Admin Portal
          </h1>
          <p className="text-xs text-[#718096]">
            NUSRL, Ranchi · Authorized Access Only
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#147DB5]/30 bg-[#EAF4FA] p-3.5 text-xs text-[#102C46] space-y-1">
        <p className="font-semibold flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#147DB5]" />
          Auth Mode:{' '}
          {authMode === 'supabase'
            ? 'Supabase Auth + Role-Based Policy'
            : 'Local Development Mode (Signed Session Cookie)'}
        </p>
        {authMode === 'local' && (
          <p className="text-[#263442]">
            Supabase environment variables are not set. Sign in using your{' '}
            <code>LOCAL_ADMIN_EMAIL</code> and <code>LOCAL_ADMIN_PASSWORD</code>{' '}
            (see <code>.env.example</code>).
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Administrator Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="cradr-admin@nusrlranchi.ac.in"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#102C46] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" /> Sign In to Dashboard
            </>
          )}
        </button>
      </form>

      <div className="text-center border-t border-[#F5F7FA] pt-4">
        <Link href="/" className="text-xs text-[#147DB5] hover:underline">
          ← Return to NUSRL CRADR Public Website
        </Link>
      </div>
    </div>
  );
}
