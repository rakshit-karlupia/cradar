import { NextResponse } from 'next/server';
import { contactEnquirySchema } from '@/lib/validation/schemas';
import { createContactEnquiry } from '@/lib/data/repository';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 8, 60_000);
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

  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid form fields.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  // Honeypot triggered silently
  if (parsed.data.website) {
    return NextResponse.json({
      message: 'Your enquiry has been recorded.',
    });
  }

  try {
    const created = await createContactEnquiry({
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      organization: parsed.data.organization,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    return NextResponse.json(
      {
        message:
          'Thank you. Your enquiry has been received by the CRADR Secretariat, NUSRL Ranchi.',
        id: created.id,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to save enquiry.' },
      { status: 500 }
    );
  }
}
