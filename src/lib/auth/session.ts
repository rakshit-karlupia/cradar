import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { AdminRole, AdminUser } from '@/types/database';
import { isSupabasePublicConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { readLocalDb } from '@/lib/data/local-store';

export const LOCAL_SESSION_COOKIE = 'cradr_admin_session';

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    'cradr-local-dev-secret-set-ADMIN_SESSION_SECRET-in-env'
  );
}

export function signLocalSessionPayload(email: string, role: AdminRole): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role,
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyLocalSessionToken(
  token: string
): { email: string; role: AdminRole } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email: string;
      role: AdminRole;
      exp: number;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { email: parsed.email, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  if (isSupabasePublicConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) return null;

    const adminClient = createSupabaseAdminClient();
    const client = adminClient || supabase;
    const { data } = await client
      .from('admin_users')
      .select('*')
      .ilike('email', user.email)
      .eq('is_active', true)
      .maybeSingle();

    return (data as AdminUser | null) ?? null;
  }

  // Local development fallback (when Supabase env vars are unset)
  const cookieStore = await cookies();
  const token = cookieStore.get(LOCAL_SESSION_COOKIE)?.value;
  if (!token) return null;

  const decoded = verifyLocalSessionToken(token);
  if (!decoded) return null;

  const db = await readLocalDb();
  const matched = db.admin_users.find(
    (u) => u.email.toLowerCase() === decoded.email.toLowerCase() && u.is_active
  );
  return matched ?? null;
}

export async function requireAdmin(
  allowedRoles: AdminRole[] = ['super_admin', 'editor', 'reviewer']
): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error('UNAUTHORIZED');
  }
  if (!allowedRoles.includes(admin.role)) {
    throw new Error('FORBIDDEN');
  }
  return admin;
}

export function getAuthMode(): 'supabase' | 'local' {
  return isSupabasePublicConfigured() ? 'supabase' : 'local';
}
