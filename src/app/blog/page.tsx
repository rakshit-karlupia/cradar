import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Search, PenSquare, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Pagination } from '@/components/ui/Pagination';
import { getBlogCategories, getBlogPosts } from '@/lib/data/repository';
import { cn, formatDisplayDate, paginateItems } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'The CRADR Blog — Legal Research & ADR Commentary',
  description:
    'Analytical articles, ADR Experts’ Corner essays, arbitration commentary, mediation research, and negotiation insights published by NUSRL CRADR.',
};

async function BlogListContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const activeCategory = params.category || 'all';
  const query = params.q || '';
  const currentPage = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);

  const [categories, posts] = await Promise.all([
    getBlogCategories(),
    getBlogPosts({ categorySlug: activeCategory, search: query }),
  ]);

  const paged = paginateItems(posts, currentPage, 6);

  const buildHref = (nextCategory: string, page = 1) => {
    const sp = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') sp.set('category', nextCategory);
    if (query) sp.set('q', query);
    if (page > 1) sp.set('page', String(page));
    const qs = sp.toString();
    return qs ? `/blog?${qs}` : '/blog';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Blog' }]} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end justify-between border-b border-[#dce4ec] pb-8 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
            Academic Legal Publishing
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
            The CRADR Blog
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#718096] leading-relaxed">
            Peer-reviewed articles, practitioner essays, and analytical commentary on
            Arbitration, Mediation, Negotiation, and ADR jurisprudence.
          </p>
        </div>

        <Link
          href="/blog/submit"
          className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0e6594] transition-colors shrink-0 self-start lg:self-auto"
        >
          <PenSquare className="h-4 w-4" />
          Submit an Article
        </Link>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildHref('all', 1)}
            className={cn(
              'rounded-md px-3.5 py-2 text-xs font-semibold transition-colors',
              activeCategory === 'all'
                ? 'bg-[#102C46] text-white'
                : 'border border-[#dce4ec] bg-white text-[#263442] hover:border-[#147DB5]'
            )}
          >
            All Blogs
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildHref(cat.slug, 1)}
              className={cn(
                'rounded-md px-3.5 py-2 text-xs font-semibold transition-colors',
                activeCategory === cat.slug
                  ? 'bg-[#102C46] text-white'
                  : 'border border-[#dce4ec] bg-white text-[#263442] hover:border-[#147DB5]'
              )}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <form action="/blog" method="get" className="relative w-full lg:w-72">
          {activeCategory !== 'all' && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search articles or authors..."
            className="w-full rounded-md border border-[#dce4ec] bg-[#F5F7FA] pl-9 pr-4 py-2 text-sm text-[#263442] focus:border-[#147DB5] focus:bg-white focus:outline-none"
          />
        </form>
      </div>

      {/* Articles Grid */}
      {paged.items.length === 0 ? (
        <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-12 text-center">
          <p className="font-serif text-xl font-bold text-[#102C46]">
            No articles found for this filter
          </p>
          <p className="mt-2 text-sm text-[#718096]">
            Reset filters or explore our rolling call for submissions.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/blog"
              className="rounded-md bg-[#102C46] px-4 py-2 text-xs font-semibold text-white"
            >
              View All Blogs
            </Link>
            <Link
              href="/blog/submit"
              className="rounded-md border border-[#dce4ec] bg-white px-4 py-2 text-xs font-semibold text-[#102C46]"
            >
              Submit Manuscript
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {paged.items.map((post) => (
              <article
                key={post.id}
                className="flex flex-col overflow-hidden rounded-lg border border-[#dce4ec] bg-white shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="relative h-48 w-full bg-[#102C46]">
                  <Image
                    src={post.featured_image_url || '/images/placeholders/blog-default.svg'}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                  {post.is_featured && (
                    <span className="absolute top-3 left-3 rounded bg-[#147DB5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-[#EAF4FA] px-2.5 py-0.5 font-semibold text-[#147DB5]">
                      {post.category_name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#718096]">
                      <Clock className="h-3 w-3" /> {post.reading_time_minutes} min read
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-xl font-bold text-[#102C46] leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-[#147DB5] transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#718096] line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#F5F7FA] flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-[#102C46]">{post.author_name}</p>
                      <p className="text-[#718096]">
                        {formatDisplayDate(post.published_at)}
                      </p>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#147DB5] hover:text-[#102C46]"
                    >
                      Read <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            currentPage={paged.currentPage}
            totalPages={paged.totalPages}
            buildHref={(p) => buildHref(activeCategory, p)}
          />
        </>
      )}
    </div>
  );
}

export default function BlogPage(props: {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading articles...</div>}>
        <BlogListContent searchParams={props.searchParams} />
      </Suspense>
    </PublicShell>
  );
}
