'use client';

import { useState } from 'react';
import { UploadCloud, Loader2, CheckCircle2 } from 'lucide-react';

export function FileUploadField({
  label,
  kind,
  accept,
  value,
  onChange,
}: {
  label: string;
  kind: 'media' | 'document';
  accept: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/upload?kind=${kind}`, {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as {
        url?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.error || 'Upload failed.');
        return;
      }
      onChange(data.url);
      setUploadedName(data.fileName || file.name);
    } catch {
      setError('Network error during upload.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#102C46]">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste URL or upload file"
          className="flex-1 rounded-md border border-[#dce4ec] px-3 py-2 text-xs text-[#263442] focus:border-[#147DB5] focus:outline-none"
        />
        <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#dce4ec] bg-[#F5F7FA] px-3 py-2 text-xs font-semibold text-[#102C46] hover:border-[#147DB5] shrink-0">
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
            </>
          ) : (
            <>
              <UploadCloud className="h-3.5 w-3.5 text-[#147DB5]" /> Upload
            </>
          )}
          <input
            type="file"
            accept={accept}
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>
      {uploadedName && (
        <p className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
          <CheckCircle2 className="h-3 w-3" /> Uploaded {uploadedName}
        </p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
