import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth/session';
import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { recordMediaUpload } from '@/lib/data/repository';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_SUBMISSION_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_MEDIA_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.svg',
  '.pdf',
]);

export async function POST(request: Request) {
  const url = new URL(request.url);
  const kind = url.searchParams.get('kind') || 'media'; // 'submission' | 'media' | 'document'

  const ip = getClientIp(request);
  const rl = checkRateLimit(`upload:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Upload rate limit exceeded. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let uploaderEmail = 'public-contributor';
  if (kind !== 'submission') {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Administrator authentication required for media/document uploads.' },
        { status: 401 }
      );
    }
    uploaderEmail = admin.email;
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart upload request.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: 'File must be between 1 byte and 10 MB.' },
      { status: 400 }
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  if (kind === 'submission') {
    if (!ALLOWED_SUBMISSION_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'Only .pdf, .doc, and .docx manuscripts are accepted for blog submissions.' },
        { status: 400 }
      );
    }
  } else if (!ALLOWED_MEDIA_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      { error: 'Allowed formats: .jpg, .jpeg, .png, .webp, .svg, and .pdf.' },
      { status: 400 }
    );
  }

  const prefix = kind === 'submission' ? 'sub' : kind === 'document' ? 'doc' : 'img';
  const safeBase = path
    .basename(file.name, ext)
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 48);
  const storedName = `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 6)}-${safeBase}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const sbAdmin = isSupabaseAdminConfigured() ? createSupabaseAdminClient() : null;
    if (sbAdmin) {
      const bucket =
        kind === 'submission'
          ? 'cradr-submissions'
          : ext === '.pdf'
            ? 'cradr-documents'
            : 'cradr-media';
      const { error: uploadError } = await sbAdmin.storage
        .from(bucket)
        .upload(storedName, buffer, {
          contentType: file.type || 'application/octet-stream',
          upsert: false,
        });
      if (uploadError) {
        return NextResponse.json({ error: uploadError.message }, { status: 500 });
      }

      const publicUrl =
        bucket === 'cradr-submissions'
          ? `supabase://${bucket}/${storedName}`
          : sbAdmin.storage.from(bucket).getPublicUrl(storedName).data.publicUrl;

      await recordMediaUpload({
        file_name: storedName,
        original_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        size_bytes: file.size,
        bucket,
        public_url: publicUrl,
        uploaded_by: uploaderEmail,
      });

      return NextResponse.json(
        {
          url: publicUrl,
          fileName: file.name,
          storedName,
          sizeBytes: file.size,
        },
        { status: 201 }
      );
    }

    // Local filesystem storage (.data/uploads) served securely via /api/uploads/[filename]
    const uploadDir = path.join(process.cwd(), '.data', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, storedName), buffer);

    const publicUrl = `/api/uploads/${storedName}`;
    await recordMediaUpload({
      file_name: storedName,
      original_name: file.name,
      mime_type: file.type || 'application/octet-stream',
      size_bytes: file.size,
      bucket: kind,
      public_url: publicUrl,
      uploaded_by: uploaderEmail,
    });

    return NextResponse.json(
      {
        url: publicUrl,
        fileName: file.name,
        storedName,
        sizeBytes: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'File upload failed.' },
      { status: 500 }
    );
  }
}
