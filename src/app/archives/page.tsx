import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Archive, Calendar, ExternalLink, FileDown, Search } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Pagination } from '@/components/ui/Pagination';
import { getArchives } from '@/lib/data/repository';
import { cn, paginateItems } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Archives — Previous Events, Competitions, Workshops & Publications',
  description:
    'Browse NUSRL CRADR archives across previous events, competitions, workshops, newsletters, and blog series filtered by year and category.',
};

const CATEGORY_TABS = [
  { label: 'All Archives', value: 'all' },
  { label: 'Previous Events', value: 'event' },
  { label: 'Previous Competitions', value: 'competition' },
  { label: 'Previous Workshops', value: 'workshop' },
  { label: 'Previous Newsletters', value: 'newsletter' },
  { label: 'Previous Blogs', value: 'blog' },
];

async function ArchivesContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; year?: string; q?: string; page?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const activeCategory = params.category || 'all';
  const activeYear = params.year ? Number.parseInt(params.year, 10) : undefined;
  const query = params.q || '';
  const currentPage = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);

  const [allItems, filtered] = await Promise.all([
    getArchives(),
    getArchives({ category: activeCategory, year: activeYear, search: query }),
  ]);

  const years = Array.from(new Set(allItems.map((i) => i.year))).sort((a, b) => b - a);
  const paged = paginateItems(filtered, currentPage, 8);

  const buildHref = (opts: { category?: string; year?: string; page?: number }) => {
    const sp = new URLSearchParams();
    const cat = opts.category ?? activeCategory;
    const yr = opts.year ?? (activeYear ? String(activeYear) : '');
    if (cat && cat !== 'all') sp.set('category', cat);
    if (yr && yr !== 'all') sp.set('year', yr);
    if (query) sp.set('q', query);
    if (opts.page && opts.page > 1) sp.set('page', String(opts.page));
    const qs = sp.toString();
    return qs ? `/archives?${qs}` : '/archives';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Archives' }]} />

      <div className="border-b border-[#dce4ec] pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
          Institutional Memory
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
          CRADR Archives
        </h1>
        <p className="mt-3 max-w-3xl text-base text-[#718096] leading-relaxed">
          Historical records of previous events, mediation competitions, capacity-building
          workshops, newsletters, and featured research series at NUSRL, Ranchi.
        </p>
      </div>

      {/* Category & Year Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => (
            <Link
              key={tab.value}
              href={buildHref({ category: tab.value, page: 1 })}
              className={cn(
                'rounded-md px-3.5 py-2 text-xs font-semibold transition-colors',
                activeCategory === tab.value
                  ? 'bg-[#102C46] text-white'
                  : 'border border-[#dce4ec] bg-white text-[#263442] hover:border-[#147DB5]'
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
              Year:
            </span>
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

          <form action="/archives" method="get" className="relative w-full sm:w-72">
            {activeCategory !== 'all' && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            {activeYear && <input type="hidden" name="year" value={activeYear} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#718096]" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Filter archive records..."
              className="w-full rounded-md border border-[#dce4ec] bg-[#F5F7FA] pl-8 pr-3 py-1.5 text-xs text-[#263442] focus:border-[#147DB5] focus:bg-white focus:outline-none"
            />
          </form>
        </div>
      </div>

      {/* Archive Records */}
      {paged.items.length === 0 ? (
        <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-12 text-center">
          <p className="font-serif text-xl font-bold text-[#102C46]">
            No archive entries found
          </p>
          <Link
            href="/archives"
            className="mt-4 inline-flex rounded-md bg-[#147DB5] px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Archive Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {paged.items.map((entry) => (
              <article
                key={entry.id}
                className="rounded-lg border border-[#dce4ec] bg-white p-6 hover:border-[#147DB5] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded bg-[#EAF4FA] px-2.5 py-0.5 font-semibold uppercase tracking-wider text-[#147DB5]">
                      <Archive className="h-3.5 w-3.5" />
                      {entry.archive_category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#718096]">
                      <Calendar className="h-3.5 w-3.5" />
                      {entry.date_label} ({entry.year})
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-xl font-bold text-[#102C46]">
                    {entry.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#263442] leading-relaxed">
                    {entry.summary}
                  </p>
                  {entry.details && (
                    <p className="mt-2 text-xs text-[#718096]">{entry.details}</p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#F5F7FA] flex flex-wrap items-center gap-3">
                  {entry.reference_url && (
                    <Link
                      href={entry.reference_url}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#102C46] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#147DB5] transition-colors"
                    >
                      View Reference <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {entry.document_url && (
                    <a
                      href={entry.document_url}
                      download
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#dce4ec] px-3.5 py-1.5 text-xs font-semibold text-[#102C46] hover:border-[#147DB5]"
                    >
                      <FileDown className="h-3.5 w-3.5" /> Download Document
                    </a>
                  )}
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

export default function ArchivesPage(props: {
  searchParams: Promise<{ category?: string; year?: string; q?: string; page?: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading archives...</div>}>
        <ArchivesContent searchParams={props.searchParams} />
      </Suspense>
    </PublicShell>
  );
}
