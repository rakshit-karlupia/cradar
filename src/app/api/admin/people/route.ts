import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  deletePerson,
  getAlumni,
  getEditorialBoard,
  getTeamMembers,
  upsertPerson,
} from '@/lib/data/repository';
import { personUpsertSchema } from '@/lib/validation/schemas';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const [team, editorial, alumni] = await Promise.all([
      getTeamMembers(true),
      getEditorialBoard(true),
      getAlumni(true),
    ]);
    return NextResponse.json({ team, editorial, alumni });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const body = await request.json();
    const kind = body?.kind as 'team' | 'editorial' | 'alumni';
    if (!['team', 'editorial', 'alumni'].includes(kind)) {
      return NextResponse.json({ error: 'Invalid person category.' }, { status: 400 });
    }
    const parsed = personUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile fields.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const payload: Record<string, unknown> = {
      id: d.id,
      name: d.name,
      designation: d.designation,
      bio: d.bio,
      photo_url: d.photo_url || '/images/placeholders/avatar-default.svg',
      sort_order: d.sort_order,
      is_active: d.is_active,
    };

    if (kind === 'team') {
      payload.role_group = d.role_group || 'member';
      payload.email = d.email || '';
      payload.linkedin_url = d.linkedin_url || '';
    } else if (kind === 'editorial') {
      payload.board_role = d.board_role || '';
      payload.affiliation = d.affiliation || 'NUSRL, Ranchi';
    } else {
      payload.batch_year = d.batch_year || 'Batch Placeholder';
      payload.former_role = d.former_role || d.designation;
      payload.current_position = d.current_position || '';
      payload.linkedin_url = d.linkedin_url || '';
      delete payload.designation;
    }

    const saved = await upsertPerson(kind, payload);
    return NextResponse.json({ person: saved }, { status: d.id ? 200 : 201 });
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
    const kind = searchParams.get('kind') as 'team' | 'editorial' | 'alumni';
    const id = searchParams.get('id');
    if (!kind || !id || !['team', 'editorial', 'alumni'].includes(kind)) {
      return NextResponse.json({ error: 'Missing kind or id.' }, { status: 400 });
    }
    await deletePerson(kind, id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
