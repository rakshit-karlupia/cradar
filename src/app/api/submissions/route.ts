import { NextResponse } from 'next/server';
import { blogSubmissionSchema } from '@/lib/validation/schemas';
import { createBlogSubmission } from '@/lib/data/repository';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`blog-submit:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = blogSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Validation failed.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ message: 'Submission recorded.' });
  }

  try {
    const created = await createBlogSubmission({
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      institution: parsed.data.institution,
      article_title: parsed.data.article_title,
      category_slug: parsed.data.category_slug,
      abstract: parsed.data.abstract,
      document_url: parsed.data.document_url,
      document_name: parsed.data.document_name,
      declaration_accepted: true,
    });
    return NextResponse.json(
      {
        message:
          'Manuscript submitted successfully! Your submission is now queued for Editorial Board review.',
        id: created.id,
        submitted_at: created.submitted_at,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to save submission.' },
      { status: 500 }
    );
  }
}
