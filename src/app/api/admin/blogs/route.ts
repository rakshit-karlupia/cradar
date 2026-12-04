import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  createAuthor,
  deleteBlogPost,
  getAuthors,
  getBlogCategories,
  getBlogPosts,
  upsertBlogPost,
} from '@/lib/data/repository';
import { blogPostUpsertSchema } from '@/lib/validation/schemas';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Server error';
  if (msg === 'UNAUTHORIZED') {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (msg === 'FORBIDDEN') {
    return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
  }
  return NextResponse.json({ error: msg }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin(['super_admin', 'editor', 'reviewer']);
    const [posts, categories, authors] = await Promise.all([
      getBlogPosts({ includeDrafts: true }),
      getBlogCategories(),
      getAuthors(),
    ]);
    return NextResponse.json({ posts, categories, authors });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(['super_admin', 'editor']);
    const body = await request.json();

    // Support quick author creation if requested
    if (body?.action === 'create_author') {
      const createdAuthor = await createAuthor({
        name: String(body.name || '').trim(),
        designation: String(body.designation || '').trim(),
        affiliation: String(body.affiliation || 'NUSRL, Ranchi').trim(),
        bio: String(body.bio || '').trim(),
        avatar_url: '/images/placeholders/avatar-default.svg',
        email: String(body.email || '').trim(),
      });
      return NextResponse.json({ author: createdAuthor }, { status: 201 });
    }

    const parsed = blogPostUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const saved = await upsertBlogPost(parsed.data);
    return NextResponse.json({ post: saved }, { status: parsed.data.id ? 200 : 201 });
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
    if (!id) {
      return NextResponse.json({ error: 'Missing blog id.' }, { status: 400 });
    }
    await deleteBlogPost(id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
