import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, BookOpen, Calendar, Gavel, FileText, Archive } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { searchAllContent } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Search Repository',
  description:
    'Search across CRADR blog articles, events, judgement digests, newsletters, and archives.',
};

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await connection();
  const { q = '' } = await searchParams;
  const query = q.trim();
  const results = await searchAllContent(query);

  const totalCount =
    results.blogs.length +
    results.events.length +
    results.digests.length +
    results.newsletters.length +
    results.archives.length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
        Search CRADR Repository
      </h1>
      <p className="mt-2 text-sm text-[#718096]">
        Search across blogs, competitions, judgement digests, newsletters, and archives.
      </p>

      <form action="/search" method="get" className="mt-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Enter keywords (e.g. mediation, arbitration, SEMC, stamp duty)..."
            className="w-full rounded-md border border-[#dce4ec] bg-[#F5F7FA] pl-10 pr-4 py-3 text-sm text-[#263442] focus:border-[#147DB5] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-[#147DB5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e6594] transition-colors"
        >
          Search
        </button>
      </form>

      {query && (
        <div className="mt-10 space-y-10">
          <p className="text-sm text-[#718096]">
            Found <strong className="text-[#102C46]">{totalCount}</strong> matching record
            {totalCount === 1 ? '' : 's'} for &ldquo;{query}&rdquo;.
          </p>

          {totalCount === 0 && (
            <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-10 text-center">
              <p className="font-serif text-lg font-bold text-[#102C46]">
                No matching content found
              </p>
              <p className="mt-2 text-sm text-[#718096]">
                Try broader terms such as &ldquo;Mediation&rdquo;, &ldquo;Arbitration&rdquo;, or &ldquo;NUSRL&rdquo;.
              </p>
            </div>
          )}

          {results.blogs.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#147DB5]" /> Blog Articles ({results.blogs.length})
              </h2>
              <div className="space-y-3">
                {results.blogs.map((b) => (
                  <Link
                    key={b.id}
                    href={`/blog/${b.slug}`}
                    className="block rounded-lg border border-[#dce4ec] p-4 hover:border-[#147DB5]"
                  >
                    <p className="text-xs font-semibold text-[#147DB5]">{b.category_name}</p>
                    <p className="font-serif text-lg font-bold text-[#102C46] mt-0.5">{b.title}</p>
                    <p className="text-sm text-[#718096] mt-1 line-clamp-2">{b.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.events.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#147DB5]" /> Events &amp; Competitions ({results.events.length})
              </h2>
              <div className="space-y-3">
                {results.events.map((e) => (
                  <Link
                    key={e.id}
                    href={`/events/${e.slug}`}
                    className="block rounded-lg border border-[#dce4ec] p-4 hover:border-[#147DB5]"
                  >
                    <p className="text-xs font-semibold uppercase text-[#147DB5]">{e.event_type}</p>
                    <p className="font-serif text-lg font-bold text-[#102C46] mt-0.5">{e.title}</p>
                    <p className="text-sm text-[#718096] mt-1">{e.short_description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.digests.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
                <Gavel className="h-5 w-5 text-[#147DB5]" /> Judgement Digests ({results.digests.length})
              </h2>
              <div className="space-y-3">
                {results.digests.map((d) => (
                  <Link
                    key={d.id}
                    href={`/judgement-digests/${d.slug}`}
                    className="block rounded-lg border border-[#dce4ec] p-4 hover:border-[#147DB5]"
                  >
                    <p className="text-xs font-semibold text-[#147DB5]">{d.court} · {d.legal_subject}</p>
                    <p className="font-serif text-lg font-bold text-[#102C46] mt-0.5">{d.case_title}</p>
                    <p className="text-sm text-[#718096] mt-1 line-clamp-2">{d.case_summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.newsletters.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#147DB5]" /> Newsletters ({results.newsletters.length})
              </h2>
              <div className="space-y-3">
                {results.newsletters.map((n) => (
                  <Link
                    key={n.id}
                    href="/newsletter"
                    className="block rounded-lg border border-[#dce4ec] p-4 hover:border-[#147DB5]"
                  >
                    <p className="text-xs font-semibold text-[#147DB5]">{n.volume_issue}</p>
                    <p className="font-serif text-lg font-bold text-[#102C46] mt-0.5">{n.title}</p>
                    <p className="text-sm text-[#718096] mt-1">{n.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.archives.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
                <Archive className="h-5 w-5 text-[#147DB5]" /> Archives ({results.archives.length})
              </h2>
              <div className="space-y-3">
                {results.archives.map((a) => (
                  <Link
                    key={a.id}
                    href={a.reference_url || '/archives'}
                    className="block rounded-lg border border-[#dce4ec] p-4 hover:border-[#147DB5]"
                  >
                    <p className="text-xs font-semibold uppercase text-[#147DB5]">
                      {a.archive_category} · {a.year}
                    </p>
                    <p className="font-serif text-lg font-bold text-[#102C46] mt-0.5">{a.title}</p>
                    <p className="text-sm text-[#718096] mt-1">{a.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-16">Searching...</div>}>
        <SearchContent searchParams={props.searchParams} />
      </Suspense>
    </PublicShell>
  );
}
