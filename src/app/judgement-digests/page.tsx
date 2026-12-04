import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Gavel, Search, FileText, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Pagination } from '@/components/ui/Pagination';
import { getJudgementDigests } from '@/lib/data/repository';
import { cn, paginateItems } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Judgement Digests — Case Summaries & Legal Analysis',
  description:
    'Curated ADR judgement digests covering arbitration, mediation, and dispute settlement rulings from the Supreme Court of India and High Courts.',
};

async function DigestsListContent({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; year?: string; q?: string; page?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const activeSubject = params.subject || 'all';
  const activeYear = params.year ? Number.parseInt(params.year, 10) : undefined;
  const query = params.q || '';
  const currentPage = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);

  const [allDigests, filtered] = await Promise.all([
    getJudgementDigests(),
    getJudgementDigests({ subject: activeSubject, year: activeYear, search: query }),
  ]);

  const years = Array.from(new Set(allDigests.map((d) => d.year))).sort((a, b) => b - a);
  const subjects = Array.from(new Set(allDigests.map((d) => d.legal_subject)));
  const paged = paginateItems(filtered, currentPage, 6);

  const buildHref = (opts: { subject?: string; year?: string; page?: number }) => {
    const sp = new URLSearchParams();
    const s = opts.subject ?? activeSubject;
    const y = opts.year ?? (activeYear ? String(activeYear) : '');
    if (s && s !== 'all') sp.set('subject', s);
    if (y && y !== 'all') sp.set('year', y);
    if (query) sp.set('q', query);
    if (opts.page && opts.page > 1) sp.set('page', String(opts.page));
    const qs = sp.toString();
    return qs ? `/judgement-digests?${qs}` : '/judgement-digests';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Judgement Digests' }]} />

      <div className="border-b border-[#dce4ec] pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
          Case Law Repository
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
          Judgement Digests
        </h1>
        <p className="mt-3 max-w-3xl text-base text-[#718096] leading-relaxed">
          Structured summaries, citations, and doctrinal analyses of judicial
          decisions shaping arbitration, mediation, and dispute resolution law.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildHref({ subject: 'all', page: 1 })}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
              activeSubject === 'all'
                ? 'bg-[#102C46] text-white'
                : 'border border-[#dce4ec] bg-white text-[#263442] hover:border-[#147DB5]'
            )}
          >
            All Subjects
          </Link>
          {subjects.map((sub) => (
            <Link
              key={sub}
              href={buildHref({ subject: sub, page: 1 })}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                activeSubject === sub
                  ? 'bg-[#102C46] text-white'
                  : 'border border-[#dce4ec] bg-white text-[#263442] hover:border-[#147DB5]'
              )}
            >
              {sub}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Link
              href={buildHref({ year: 'all', page: 1 })}
              className={cn(
                'rounded px-2.5 py-1 text-xs font-medium',
                !activeYear
                  ? 'bg-[#EAF4FA] text-[#147DB5]'
                  : 'text-[#718096] hover:text-[#102C46]'
              )}
            >
              All Years
            </Link>
            {years.map((yr) => (
              <Link
                key={yr}
                href={buildHref({ year: String(yr), page: 1 })}
                className={cn(
                  'rounded px-2.5 py-1 text-xs font-medium',
                  activeYear === yr
                    ? 'bg-[#EAF4FA] text-[#147DB5]'
                    : 'text-[#718096] hover:text-[#102C46]'
                )}
              >
                {yr}
              </Link>
            ))}
          </div>

          <form action="/judgement-digests" method="get" className="relative">
            {activeSubject !== 'all' && (
              <input type="hidden" name="subject" value={activeSubject} />
            )}
            {activeYear && <input type="hidden" name="year" value={activeYear} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#718096]" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search case, court, citation..."
              className="rounded-md border border-[#dce4ec] bg-[#F5F7FA] pl-8 pr-3 py-1.5 text-xs text-[#263442] focus:border-[#147DB5] focus:bg-white focus:outline-none"
            />
          </form>
        </div>
      </div>

      {/* List */}
      {paged.items.length === 0 ? (
        <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-12 text-center">
          <p className="font-serif text-xl font-bold text-[#102C46]">
            No judgement digests match your filters
          </p>
          <Link
            href="/judgement-digests"
            className="mt-4 inline-flex rounded-md bg-[#147DB5] px-4 py-2 text-xs font-semibold text-white"
          >
            View All Digests
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {paged.items.map((digest) => (
              <article
                key={digest.id}
                className="rounded-lg border border-[#dce4ec] bg-white p-6 hover:border-[#147DB5] transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-[#EAF4FA] px-2.5 py-0.5 font-semibold text-[#147DB5]">
                      <Gavel className="h-3.5 w-3.5" />
                      {digest.legal_subject}
                    </span>
                    <span className="font-medium text-[#102C46]">{digest.court}</span>
                    <span className="text-[#718096]">·</span>
                    <span className="text-[#718096]">{digest.judgement_date_label}</span>
                  </div>
                  <span className="rounded bg-[#F5F7FA] px-2.5 py-0.5 font-mono text-[11px] text-[#263442]">
                    {digest.case_citation}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-2xl font-bold text-[#102C46] leading-snug">
                  <Link
                    href={`/judgement-digests/${digest.slug}`}
                    className="hover:text-[#147DB5] transition-colors"
                  >
                    {digest.case_title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[#263442]">
                  {digest.case_summary}
                </p>

                <div className="mt-5 pt-4 border-t border-[#F5F7FA] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs text-[#718096]">
                    <span>Year: {digest.year}</span>
                    {digest.pdf_url && (
                      <span className="inline-flex items-center gap-1 text-[#147DB5] font-medium">
                        <FileText className="h-3.5 w-3.5" /> PDF Available
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/judgement-digests/${digest.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#102C46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#147DB5] transition-colors"
                  >
                    Read Summary &amp; Analysis <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            currentPage={paged.currentPage}
            totalPages={paged.totalPages}
            buildHref={(p) => buildHref({ page: p })}
          />
        </>
      )}
    </div>
  );
}

export default function JudgementDigestsPage(props: {
  searchParams: Promise<{ subject?: string; year?: string; q?: string; page?: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading digests...</div>}>
        <DigestsListContent searchParams={props.searchParams} />
      </Suspense>
    </PublicShell>
  );
}
