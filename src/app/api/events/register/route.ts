import { NextResponse } from 'next/server';
import { eventRegistrationSchema } from '@/lib/validation/schemas';
import { createEventRegistration } from '@/lib/data/repository';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`event-reg:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = eventRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid registration fields.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  try {
    const created = await createEventRegistration(parsed.data);
    return NextResponse.json(
      {
        message: 'Registration successfully submitted. Reference ID: ' + created.id,
        id: created.id,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to register.' },
      { status: 500 }
    );
  }
}
