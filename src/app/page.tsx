import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  FileText,
  Gavel,
  Mail,
  MapPin,
  Scale,
  Users,
} from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { MotionFade } from '@/components/ui/MotionFade';
import { NewsletterSubscribeForm } from '@/components/ui/NewsletterSubscribeForm';
import {
  getBlogPosts,
  getEvents,
  getJudgementDigests,
  getNewsletters,
  getSiteSettings,
} from '@/lib/data/repository';
import { formatDisplayDate } from '@/lib/utils';

function HomeLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 animate-pulse space-y-12">
      <div className="h-80 rounded-xl bg-[#F5F7FA]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-64 rounded-xl bg-[#F5F7FA]" />
        <div className="h-64 rounded-xl bg-[#F5F7FA]" />
        <div className="h-64 rounded-xl bg-[#F5F7FA]" />
      </div>
    </div>
  );
}

async function HomeContent() {
  await connection();
  const [settings, events, posts, digests, newsletters] = await Promise.all([
    getSiteSettings(),
    getEvents({ featuredOnly: true }),
    getBlogPosts(),
    getJudgementDigests({ featuredOnly: true }),
    getNewsletters(),
  ]);

  const featuredEvents = events.slice(0, 3);
  const featuredPosts = posts.filter((p) => p.is_featured).slice(0, 2);
  const recentPosts = posts.slice(0, 4);
  const featuredDigests = digests.slice(0, 2);
  const latestNewsletter = newsletters.find((n) => n.is_latest) || newsletters[0];

  return (
    <>
      {/* B. Academic Editorial Hero Section */}
      <section className="relative overflow-hidden bg-[#102C46] text-white border-b border-[#147DB5]/30">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,125,181,0.22),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#147DB5]/50 bg-[#147DB5]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#EAF4FA]">
                <Scale className="h-3.5 w-3.5 text-[#147DB5]" />
                {settings.institution_name}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.18] tracking-tight text-white">
                {settings.hero_headline}
              </h1>

              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#EAF4FA]/85">
                {settings.hero_description}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0e6594] transition-colors"
                >
                  Explore Our Research
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  Upcoming Events
                  <Calendar className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Institutional Editorial Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-white/5 p-6 sm:p-8 backdrop-blur-xs">
                <div className="flex items-center gap-4 border-b border-white/15 pb-5">
                  <div className="h-16 w-16 rounded-lg bg-[#102C46] border border-[#147DB5]/50 p-1.5 shrink-0">
                    <Image
                      src="/images/cradr-logo.svg"
                      alt="CRADR NUSRL Official Emblem"
                      width={64}
                      height={64}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                      Research Verticals
                    </p>
                    <h2 className="font-serif text-xl font-bold text-white mt-0.5">
                      Centre for Research in ADR
                    </h2>
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <dt className="text-xs text-[#EAF4FA]/70">Arbitration</dt>
                    <dd className="mt-1 font-medium text-white">
                      Domestic &amp; Cross-Border
                    </dd>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <dt className="text-xs text-[#EAF4FA]/70">Mediation</dt>
                    <dd className="mt-1 font-medium text-white">
                      Statutory &amp; Clinical ADR
                    </dd>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <dt className="text-xs text-[#EAF4FA]/70">Negotiation</dt>
                    <dd className="mt-1 font-medium text-white">
                      Interest-Based Practice
                    </dd>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <dt className="text-xs text-[#EAF4FA]/70">Publications</dt>
                    <dd className="mt-1 font-medium text-white">
                      Blog, Digests &amp; Bulletins
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-[#EAF4FA]/80">
                  <span>Open for rolling manuscript submissions</span>
                  <Link
                    href="/blog/submit"
                    className="font-semibold text-[#EAF4FA] hover:text-white underline underline-offset-4"
                  >
                    Submit Article →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. About CRADR */}
      <section className="bg-[#F5F7FA] py-16 border-b border-[#dce4ec]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionFade>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                  Institutional Mandate
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-[#102C46] leading-tight">
                  About CRADR at NUSRL, Ranchi
                </h2>
                <div className="mt-4 h-1 w-16 bg-[#147DB5]" />
              </div>

              <div className="lg:col-span-8 space-y-4">
                <p className="text-base sm:text-lg leading-relaxed text-[#263442]">
                  {settings.about_summary}
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#718096]">
                  {settings.mission_text}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-5">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#147DB5] hover:text-[#102C46] transition-colors"
                  >
                    Read More About CRADR
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/about#team"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#263442] hover:text-[#147DB5] transition-colors"
                  >
                    <Users className="h-4 w-4 text-[#147DB5]" />
                    Team &amp; Editorial Board
                  </Link>
                </div>
              </div>
            </div>
          </MotionFade>
        </div>
      </section>

      {/* D. Featured Events */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                Competitions &amp; Conferences
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#102C46]">
                Featured Events
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#147DB5] hover:text-[#102C46] transition-colors"
            >
              View All Events <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event, idx) => (
              <MotionFade key={event.id} delay={idx * 0.05}>
                <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#dce4ec] bg-white shadow-xs hover:shadow-md transition-shadow">
                  <div className="relative h-48 w-full bg-[#102C46] overflow-hidden">
                    <Image
                      src={event.poster_url || '/images/placeholders/event-default.svg'}
                      alt={event.title}
                      fill
                      className="object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#102C46] shadow-xs">
                      {event.status}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#147DB5]">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{event.event_date_label}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-bold text-[#102C46] leading-snug">
                      <Link
                        href={`/events/${event.slug}`}
                        className="hover:text-[#147DB5] transition-colors"
                      >
                        {event.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#718096] line-clamp-3 flex-1">
                      {event.short_description}
                    </p>
                    <div className="mt-5 pt-4 border-t border-[#F5F7FA] flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-[#718096]">
                        {event.event_type}
                      </span>
                      <Link
                        href={`/events/${event.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#EAF4FA] px-3.5 py-1.5 text-xs font-semibold text-[#102C46] hover:bg-[#147DB5] hover:text-white transition-colors"
                      >
                        View Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </MotionFade>
            ))}
          </div>
        </div>
      </section>

      {/* E. Featured Publications (Selected Blogs + Judgement Digests + Latest Newsletter) */}
      <section className="py-16 bg-[#F5F7FA] border-y border-[#dce4ec]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                Editorial Selections
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#102C46]">
                Featured Publications &amp; Digests
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/judgement-digests"
                className="text-sm font-semibold text-[#147DB5] hover:text-[#102C46]"
              >
                All Digests →
              </Link>
              <Link
                href="/newsletter"
                className="text-sm font-semibold text-[#147DB5] hover:text-[#102C46]"
              >
                Newsletters →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Featured Articles */}
            <div className="lg:col-span-7 space-y-5">
              {featuredPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-lg border border-[#dce4ec] bg-white p-6 hover:border-[#147DB5] transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-[#EAF4FA] px-2.5 py-0.5 font-semibold text-[#147DB5]">
                      {post.category_name}
                    </span>
                    <span className="text-[#718096]">·</span>
                    <span className="text-[#718096]">
                      {formatDisplayDate(post.published_at)}
                    </span>
                    <span className="text-[#718096]">·</span>
                    <span className="inline-flex items-center gap-1 text-[#718096]">
                      <Clock className="h-3 w-3" /> {post.reading_time_minutes} min read
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-bold text-[#102C46] leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-[#147DB5] transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-[#718096] leading-relaxed line-clamp-2">
                    {post.excerpt}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-[#263442]">
                    <span className="font-medium">By {post.author_name}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-semibold text-[#147DB5] hover:underline"
                    >
                      Read Article →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Featured Judgement Digests + Latest Newsletter */}
            <div className="lg:col-span-5 space-y-5">
              {featuredDigests.map((digest) => (
                <article
                  key={digest.id}
                  className="rounded-lg border border-[#dce4ec] bg-white p-5 hover:border-[#147DB5] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#147DB5] font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Gavel className="h-3.5 w-3.5" />
                      Judgement Digest
                    </span>
                    <span className="text-[#718096] font-normal">{digest.court}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-bold text-[#102C46] leading-snug">
                    <Link
                      href={`/judgement-digests/${digest.slug}`}
                      className="hover:text-[#147DB5] transition-colors"
                    >
                      {digest.case_title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-xs text-[#718096] line-clamp-2">
                    {digest.case_summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="rounded bg-[#F5F7FA] px-2 py-0.5 text-[#263442]">
                      {digest.legal_subject}
                    </span>
                    <Link
                      href={`/judgement-digests/${digest.slug}`}
                      className="font-semibold text-[#147DB5] hover:underline"
                    >
                      View Digest →
                    </Link>
                  </div>
                </article>
              ))}

              {latestNewsletter && (
                <div className="rounded-lg border border-[#147DB5]/30 bg-[#102C46] p-5 text-white">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#147DB5]">
                    <FileText className="h-4 w-4" />
                    Latest Newsletter
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-bold text-white">
                    {latestNewsletter.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#EAF4FA]/75">
                    {latestNewsletter.volume_issue} · {latestNewsletter.publication_date_label}
                  </p>
                  <div className="mt-4">
                    <Link
                      href="/newsletter"
                      className="inline-flex items-center gap-1.5 rounded bg-[#147DB5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e6594] transition-colors"
                    >
                      Read Newsletter PDF <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* F. Recent Blogs */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                The CRADR Blog
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#102C46]">
                Recent Articles &amp; Case Comments
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/blog/submit"
                className="text-sm font-medium text-[#263442] hover:text-[#147DB5]"
              >
                Submission Guidelines
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#147DB5] hover:text-[#102C46]"
              >
                All Blogs <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {recentPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col rounded-lg border border-[#dce4ec] bg-white overflow-hidden hover:shadow-sm transition-shadow"
              >
                <div className="relative h-40 w-full bg-[#102C46]">
                  <Image
                    src={post.featured_image_url || '/images/placeholders/blog-default.svg'}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#147DB5]">
                    {post.category_name}
                  </span>
                  <h3 className="mt-1.5 font-serif text-base font-bold text-[#102C46] leading-snug line-clamp-3">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-[#147DB5] transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <div className="mt-auto pt-4 text-xs text-[#718096] space-y-1 border-t border-[#F5F7FA]">
                    <p className="font-medium text-[#263442] truncate">
                      {post.author_name}
                    </p>
                    <div className="flex items-center justify-between">
                      <span>{formatDisplayDate(post.published_at)}</span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3" /> {post.reading_time_minutes}m
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* G. Newsletter Subscription & Institutional Contact Strip */}
      <section className="bg-[#EAF4FA] py-16 border-t border-[#dce4ec]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 rounded-xl bg-[#102C46] p-8 sm:p-10 text-white shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                Stay Informed
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-white">
                Subscribe to the CRADR Newsletter
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#EAF4FA]/85 leading-relaxed">
                Receive quarterly ADR updates, case digests, calls for submissions, and
                competition announcements from CRADR, NUSRL Ranchi.
              </p>
              <div className="mt-6">
                <NewsletterSubscribeForm variant="dark" />
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[#dce4ec] bg-white p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
                Get in Touch
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#102C46]">
                Contact NUSRL CRADR
              </h2>
              <ul className="mt-5 space-y-4 text-sm text-[#263442]">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#147DB5] shrink-0" />
                  <a
                    href={`mailto:${settings.official_email}`}
                    className="font-medium text-[#147DB5] hover:underline"
                  >
                    {settings.official_email}
                  </a>
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-md bg-[#102C46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] transition-colors"
                >
                  Send an Enquiry
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/blog/submit"
                  className="inline-flex items-center gap-2 rounded-md border border-[#dce4ec] px-5 py-2.5 text-sm font-semibold text-[#102C46] hover:border-[#147DB5] transition-colors"
                >
                  Submit Article
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <PublicShell>
      <Suspense fallback={<HomeLoadingSkeleton />}>
        <HomeContent />
      </Suspense>
    </PublicShell>
  );
}
