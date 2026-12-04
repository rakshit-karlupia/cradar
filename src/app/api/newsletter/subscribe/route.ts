import { NextResponse } from 'next/server';
import { newsletterSubscribeSchema } from '@/lib/validation/schemas';
import { subscribeNewsletter } from '@/lib/data/repository';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`newsletter:${ip}`, 10, 60_000);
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

  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid email address.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  try {
    const result = await subscribeNewsletter(parsed.data);
    return NextResponse.json(
      {
        message: result.alreadySubscribed
          ? 'This email is already subscribed to the NUSRL CRADR Newsletter.'
          : 'Subscription confirmed! You will receive future NUSRL CRADR newsletters and updates.',
        alreadySubscribed: result.alreadySubscribed,
      },
      { status: result.alreadySubscribed ? 200 : 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Subscription failed.' },
      { status: 500 }
    );
  }
}
