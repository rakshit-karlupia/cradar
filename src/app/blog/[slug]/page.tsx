import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MarkdownProse } from '@/components/ui/MarkdownProse';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { getBlogPostBySlug, getBlogPosts } from '@/lib/data/repository';
import { formatDisplayDate } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at,
    },
  };
}

async function BlogDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const allPosts = await getBlogPosts();
  const related = allPosts
    .filter((p) => p.id !== post.id)
    .sort((a, b) => {
      const aMatch = a.category_id === post.category_id ? 1 : 0;
      const bMatch = b.category_id === post.category_id ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    author: {
      '@type': 'Person',
      name: post.author_name || 'CRADR Contributor',
    },
    publisher: {
      '@type': 'Organization',
      name: 'CRADR – National University of Study and Research in Law (NUSRL), Ranchi',
    },
  };

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: 'Blog', href: '/blog' },
          {
            label: post.category_name || 'Article',
            href: `/blog?category=${post.category_slug || 'all'}`,
          },
          { label: post.title },
        ]}
      />

      <header className="space-y-5 border-b border-[#dce4ec] pb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Link
            href={`/blog?category=${post.category_slug}`}
            className="rounded bg-[#EAF4FA] px-3 py-1 font-semibold text-[#147DB5] hover:bg-[#147DB5] hover:text-white transition-colors"
          >
            {post.category_name}
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[#718096]">
            <Calendar className="h-3.5 w-3.5" />
            {formatDisplayDate(post.published_at)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#718096]">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time_minutes} min read
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C46] leading-tight">
          {post.title}
        </h1>

        <p className="text-base sm:text-lg text-[#718096] leading-relaxed">
          {post.excerpt}
        </p>

        {/* Author & Share row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 overflow-hidden rounded-full border border-[#dce4ec] bg-[#EAF4FA]">
              <Image
                src={post.author_avatar_url || '/images/placeholders/avatar-default.svg'}
                alt={post.author_name || 'Author'}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#102C46]">
                {post.author_name}
              </p>
              {post.author_designation && (
                <p className="text-xs text-[#718096]">{post.author_designation}</p>
              )}
            </div>
          </div>

          <ShareButtons title={post.title} path={`/blog/${post.slug}`} />
        </div>
      </header>

      {/* Featured Image */}
      <div className="my-8 relative h-64 sm:h-96 w-full overflow-hidden rounded-xl border border-[#dce4ec] bg-[#102C46]">
        <Image
          src={post.featured_image_url || '/images/placeholders/blog-default.svg'}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Article Body */}
      <div className="mx-auto max-w-3xl py-2">
        <MarkdownProse content={post.content} />

        {/* Author Bio Box */}
        <div className="mt-12 rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-6 flex flex-col sm:flex-row items-start gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#dce4ec] bg-white">
            <Image
              src={post.author_avatar_url || '/images/placeholders/avatar-default.svg'}
              alt={post.author_name || 'Author'}
              fill
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#147DB5]">
              About the Author
            </p>
            <h3 className="font-serif text-lg font-bold text-[#102C46] mt-0.5">
              {post.author_name}
            </h3>
            {post.author_designation && (
              <p className="text-xs font-medium text-[#718096]">
                {post.author_designation}
              </p>
            )}
            <p className="mt-2 text-sm text-[#263442] leading-relaxed">
              {post.author_bio || 'Contributor to the NUSRL CRADR Blog.'}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#dce4ec] pt-6">
          <ShareButtons title={post.title} path={`/blog/${post.slug}`} />
          <Link
            href="/blog/submit"
            className="text-sm font-semibold text-[#147DB5] hover:underline"
          >
            Want to contribute? Submit an Article →
          </Link>
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#dce4ec] pt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl font-bold text-[#102C46]">
              Related Articles
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#147DB5] hover:text-[#102C46]"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-[#dce4ec] bg-white p-5 hover:border-[#147DB5] transition-colors"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#147DB5]">
                  {item.category_name}
                </span>
                <h3 className="mt-2 font-serif text-lg font-bold text-[#102C46] leading-snug line-clamp-2">
                  <Link href={`/blog/${item.slug}`} className="hover:text-[#147DB5]">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-2 text-xs text-[#718096]">
                  {item.author_name} · {formatDisplayDate(item.published_at)}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function BlogDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-16">Loading article...</div>}>
        <BlogDetailContent params={props.params} />
      </Suspense>
    </PublicShell>
  );
}
