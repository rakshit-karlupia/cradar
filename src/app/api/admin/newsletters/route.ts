import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  deleteNewsletter,
  getNewsletters,
  upsertNewsletter,
} from '@/lib/data/repository';
import { newsletterUpsertSchema } from '@/lib/validation/schemas';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const newsletters = await getNewsletters(true);
    return NextResponse.json({ newsletters });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const body = await request.json();
    const parsed = newsletterUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid newsletter data.' },
        { status: 400 }
      );
    }
    const saved = await upsertNewsletter(parsed.data);
    return NextResponse.json({ newsletter: saved }, { status: parsed.data.id ? 200 : 201 });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function PUT(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing newsletter id.' }, { status: 400 });
    await deleteNewsletter(id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
