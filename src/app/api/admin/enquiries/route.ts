import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/session';
import {
  deleteContactEnquiry,
  getContactEnquiries,
  updateContactEnquiryStatus,
} from '@/lib/data/repository';

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['new', 'in_progress', 'resolved']),
});

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const enquiries = await getContactEnquiries();
    return NextResponse.json({ enquiries });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status payload.' }, { status: 400 });
    }
    const updated = await updateContactEnquiryStatus(parsed.data.id, parsed.data.status);
    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing enquiry id.' }, { status: 400 });
    await deleteContactEnquiry(id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
