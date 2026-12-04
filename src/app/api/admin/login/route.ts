import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabasePublicConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { readLocalDb } from '@/lib/data/local-store';
import {
  LOCAL_SESSION_COOKIE,
  signLocalSessionPayload,
} from '@/lib/auth/session';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin-login:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  if (isSupabasePublicConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase client unavailable.' },
        { status: 500 }
      );
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    const adminClient = createSupabaseAdminClient() || supabase;
    const { data: adminRecord } = await adminClient
      .from('admin_users')
      .select('*')
      .ilike('email', email)
      .eq('is_active', true)
      .maybeSingle();

    if (!adminRecord) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'Account is not authorized as an active CRADR administrator.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ user: adminRecord });
  }

  // Local development fallback mode (when Supabase env vars are not set)
  const expectedPassword =
    process.env.LOCAL_ADMIN_PASSWORD || 'ChangeMe!CRADR2026';
  const expectedEmail = (
    process.env.LOCAL_ADMIN_EMAIL || 'cradr-admin@nusrlranchi.ac.in'
  ).toLowerCase();

  const db = await readLocalDb();
  const adminUser = db.admin_users.find(
    (u) => u.email.toLowerCase() === email && u.is_active
  );

  if (!adminUser || (email !== expectedEmail && !adminUser) || password !== expectedPassword) {
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 }
    );
  }

  const token = signLocalSessionPayload(adminUser.email, adminUser.role);
  const response = NextResponse.json({ user: adminUser });
  response.cookies.set(LOCAL_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12,
  });

  return response;
}
