'use client';

import { useState } from 'react';
import { Share2, Check, Copy, Mail } from 'lucide-react';

export function ShareButtons({
  title,
  path,
}: {
  title: string;
  path: string;
}) {
  const [copied, setCopied] = useState(false);

  function getShareUrl() {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${path}`;
    }
    return path;
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  const encodedTitle = encodeURIComponent(title);
  const fullUrl =
    typeof window !== 'undefined'
      ? encodeURIComponent(`${window.location.origin}${path}`)
      : encodeURIComponent(path);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#718096] mr-1">
        <Share2 className="h-3.5 w-3.5" />
        Share
      </span>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${fullUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-md border border-[#dce4ec] bg-white px-3 py-1.5 text-xs font-medium text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5] transition-colors"
      >
        LinkedIn
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${fullUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-md border border-[#dce4ec] bg-white px-3 py-1.5 text-xs font-medium text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5] transition-colors"
      >
        X / Twitter
      </a>
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${fullUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-md border border-[#dce4ec] bg-white px-3 py-1.5 text-xs font-medium text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5] transition-colors"
      >
        WhatsApp
      </a>
      <a
        href={`mailto:?subject=${encodedTitle}&body=${fullUrl}`}
        className="inline-flex items-center gap-1 rounded-md border border-[#dce4ec] bg-white px-3 py-1.5 text-xs font-medium text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5] transition-colors"
      >
        <Mail className="h-3.5 w-3.5" />
        Email
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded-md border border-[#dce4ec] bg-[#F5F7FA] px-3 py-1.5 text-xs font-medium text-[#102C46] hover:border-[#147DB5] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copy Link
          </>
        )}
      </button>
    </div>
  );
}
