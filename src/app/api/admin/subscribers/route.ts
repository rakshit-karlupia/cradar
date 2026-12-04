import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  deleteNewsletterSubscriber,
  getNewsletterSubscribers,
} from '@/lib/data/repository';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const subscribers = await getNewsletterSubscribers();
    return NextResponse.json({ subscribers });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing subscriber id.' }, { status: 400 });
    await deleteNewsletterSubscriber(id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
