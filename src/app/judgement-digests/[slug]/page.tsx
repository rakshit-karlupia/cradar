import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Gavel, Calendar, BookMarked, Download, FileText } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MarkdownProse } from '@/components/ui/MarkdownProse';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { getJudgementDigestBySlug, getJudgementDigests } from '@/lib/data/repository';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const digest = await getJudgementDigestBySlug(slug);
  if (!digest) return { title: 'Digest Not Found' };
  return {
    title: digest.case_title,
    description: digest.case_summary,
  };
}

async function DigestDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const digest = await getJudgementDigestBySlug(slug);
  if (!digest) {
    notFound();
  }

  const all = await getJudgementDigests();
  const related = all.filter((d) => d.id !== digest.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Judgement Digests', href: '/judgement-digests' },
          { label: digest.case_title },
        ]}
      />

      <header className="border-b border-[#dce4ec] pb-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded bg-[#102C46] px-3 py-1 font-semibold text-white">
            <Gavel className="h-3.5 w-3.5 text-[#147DB5]" />
            {digest.legal_subject}
          </span>
          <span className="rounded bg-[#EAF4FA] px-3 py-1 font-semibold text-[#147DB5]">
            {digest.court}
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C46] leading-tight">
          {digest.case_title}
        </h1>

        <dl className="grid grid-cols-1 gap-4 rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-5 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
              Court
            </dt>
            <dd className="mt-1 font-medium text-[#102C46]">{digest.court}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
              Case Citation
            </dt>
            <dd className="mt-1 font-mono text-xs sm:text-sm text-[#102C46]">
              {digest.case_citation}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
              Date / Year
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 font-medium text-[#102C46]">
              <Calendar className="h-3.5 w-3.5 text-[#147DB5]" />
              {digest.judgement_date_label} ({digest.year})
            </dd>
          </div>
        </dl>

        <ShareButtons
          title={digest.case_title}
          path={`/judgement-digests/${digest.slug}`}
        />
      </header>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2 mb-3">
            <BookMarked className="h-5 w-5 text-[#147DB5]" />
            Case Summary
          </h2>
          <div className="rounded-lg border border-[#dce4ec] bg-white p-6 text-base leading-relaxed text-[#263442]">
            {digest.case_summary}
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold text-[#102C46] mb-3">
            Legal Analysis &amp; ADR Implications
          </h2>
          <div className="rounded-lg border border-[#dce4ec] bg-white p-6 sm:p-8">
            <MarkdownProse content={digest.legal_analysis} />
          </div>
        </section>

        {digest.pdf_url && (
          <section className="rounded-lg border border-[#147DB5]/30 bg-[#EAF4FA] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#147DB5]" />
                  Attached Judgement / Digest PDF
                </h2>
                <p className="text-xs text-[#263442] mt-1">
                  Download or review the attached document directly below.
                </p>
              </div>
              <a
                href={digest.pdf_url}
                download
                className="inline-flex items-center gap-2 rounded-md bg-[#102C46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#147DB5] transition-colors shrink-0"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
            </div>
            <div className="h-96 w-full overflow-hidden rounded-lg border border-[#dce4ec] bg-white">
              <iframe
                src={digest.pdf_url}
                title={`Digest PDF - ${digest.case_title}`}
                className="h-full w-full"
              />
            </div>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t border-[#dce4ec] pt-10">
          <h2 className="font-serif text-2xl font-bold text-[#102C46] mb-6">
            More Judgement Digests
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-[#dce4ec] bg-white p-5 hover:border-[#147DB5]"
              >
                <span className="text-[11px] font-semibold text-[#147DB5]">
                  {item.legal_subject}
                </span>
                <h3 className="mt-1.5 font-serif text-base font-bold text-[#102C46] line-clamp-2">
                  <Link href={`/judgement-digests/${item.slug}`} className="hover:text-[#147DB5]">
                    {item.case_title}
                  </Link>
                </h3>
                <p className="mt-2 text-xs text-[#718096]">
                  {item.court} · {item.year}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function JudgementDigestDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-16">Loading digest...</div>}>
        <DigestDetailContent params={props.params} />
      </Suspense>
    </PublicShell>
  );
}
