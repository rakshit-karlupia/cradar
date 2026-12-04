import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  getBlogSubmissions,
  updateBlogSubmissionStatus,
} from '@/lib/data/repository';
import { submissionUpdateSchema } from '@/lib/validation/schemas';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const submissions = await getBlogSubmissions();
    return NextResponse.json({ submissions });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const body = await request.json();
    const id = String(body?.id || '');
    if (!id) return NextResponse.json({ error: 'Missing submission id.' }, { status: 400 });
    const parsed = submissionUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid status update.' },
        { status: 400 }
      );
    }
    const updated = await updateBlogSubmissionStatus(
      id,
      parsed.data.status,
      parsed.data.reviewer_notes
    );
    return NextResponse.json({ submission: updated });
  } catch (err) {
    return handleAuthError(err);
  }
}
