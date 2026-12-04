'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Download, Eye, FileText, ExternalLink } from 'lucide-react';
import type { Newsletter } from '@/types/database';

export function NewsletterViewer({
  newsletters,
}: {
  newsletters: Newsletter[];
}) {
  const defaultIssue = newsletters.find((n) => n.is_latest) || newsletters[0] || null;
  const [selected, setSelected] = useState<Newsletter | null>(defaultIssue);

  if (!selected) {
    return (
      <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-10 text-center">
        <p className="font-serif text-xl font-bold text-[#102C46]">
          No newsletters published yet
        </p>
        <p className="mt-2 text-sm text-[#718096]">
          Upload PDF newsletters through the Admin Dashboard to publish them here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Spotlight / Online PDF Reader */}
      <section className="rounded-xl border border-[#dce4ec] bg-white overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 bg-[#E5F3FB] p-6 sm:p-8 text-[#102C46] flex flex-col justify-between border-r border-[#CFE2F0]">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0D72B9]">
                <FileText className="h-4 w-4" />
                {selected.is_latest ? 'Latest Edition' : 'Archived Issue'}
              </div>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#102C46] leading-snug">
                {selected.title}
              </h2>
              <p className="mt-2 text-xs font-medium text-[#5c7085]">
                {selected.volume_issue} · {selected.publication_date_label}
              </p>

              <div className="my-5 relative h-52 w-40 overflow-hidden rounded border border-[#CFE2F0] shadow-md">
                <Image
                  src={selected.cover_image_url || '/images/placeholders/newsletter-cover.svg'}
                  alt={selected.title}
                  fill
                  className="object-cover"
                />
              </div>

              <p className="text-sm leading-relaxed text-[#263442]">
                {selected.summary}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 pt-4 border-t border-[#CFE2F0]">
              <a
                href={selected.pdf_url}
                download
                className="inline-flex items-center gap-2 rounded-md bg-[#0D72B9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#095992] transition-colors"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
              <a
                href={selected.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#0D72B9]/40 bg-white px-4 py-2.5 text-xs font-semibold text-[#102C46] hover:bg-[#F2F8FC] transition-colors"
              >
                Open Fullscreen <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 bg-[#F5F7FA] p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102C46]">
                <Eye className="h-4 w-4 text-[#147DB5]" />
                Online Newsletter Viewer
              </span>
              <span className="text-xs text-[#718096]">
                PDF Document · {selected.publication_year}
              </span>
            </div>
            <div className="h-[540px] w-full overflow-hidden rounded-lg border border-[#dce4ec] bg-white">
              <iframe
                src={selected.pdf_url}
                title={`PDF Viewer - ${selected.title}`}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Archive / Previous Newsletters */}
      <section>
        <h2 className="font-serif text-2xl font-bold text-[#102C46] mb-6">
          Newsletter Archive &amp; Previous Issues
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {newsletters.map((nl) => {
            const active = selected.id === nl.id;
            return (
              <article
                key={nl.id}
                className={`rounded-lg border p-5 transition-colors flex flex-col ${
                  active
                    ? 'border-[#147DB5] bg-[#EAF4FA]/50'
                    : 'border-[#dce4ec] bg-white hover:border-[#147DB5]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#147DB5]">{nl.volume_issue}</span>
                  <span className="rounded bg-[#F5F7FA] px-2 py-0.5 text-[#718096]">
                    {nl.publication_year}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-[#102C46]">
                  {nl.title}
                </h3>
                <p className="mt-1 text-xs text-[#718096]">
                  {nl.publication_date_label}
                </p>
                <p className="mt-2.5 text-sm text-[#263442] line-clamp-3 flex-1">
                  {nl.summary}
                </p>
                <div className="mt-4 pt-3 border-t border-[#dce4ec]/60 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelected(nl)}
                    className="inline-flex items-center gap-1.5 rounded bg-[#102C46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#147DB5] transition-colors cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {active ? 'Viewing Now' : 'View Online'}
                  </button>
                  <a
                    href={nl.pdf_url}
                    download
                    className="inline-flex items-center gap-1.5 rounded border border-[#dce4ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#102C46] hover:border-[#147DB5] transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
