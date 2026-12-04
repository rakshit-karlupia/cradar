import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import { getSiteSettings, updateSiteSettings } from '@/lib/data/repository';
import { siteSettingsSchema } from '@/lib/validation/schemas';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Super Admin role required for site settings.' }, { status: 403 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin(['super_admin']);
    const body = await request.json();
    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid settings fields.' },
        { status: 400 }
      );
    }
    const updated = await updateSiteSettings(parsed.data);
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return handleAuthError(err);
  }
}
