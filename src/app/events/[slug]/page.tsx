import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  FileText,
  Award,
  CheckSquare,
  UserCheck,
  Images,
} from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MarkdownProse } from '@/components/ui/MarkdownProse';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { EventRegistrationForm } from '@/components/forms/EventRegistrationForm';
import { getEventBySlug, getEvents } from '@/lib/data/repository';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return { title: 'Event Not Found' };
  }
  return {
    title: event.title,
    description: event.short_description,
    openGraph: {
      title: `${event.title} | NUSRL CRADR`,
      description: event.short_description,
    },
  };
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    notFound();
  }

  const allEvents = await getEvents();
  const otherEvents = allEvents.filter((e) => e.id !== event.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Events', href: '/events' },
          { label: event.title },
        ]}
      />

      {/* Event Header Banner */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start border-b border-[#dce4ec] pb-10">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#102C46] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              {event.event_type}
            </span>
            <span className="rounded bg-[#EAF4FA] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#147DB5]">
              {event.status}
            </span>
            <span className="text-xs font-medium text-[#718096]">
              Edition Year: {event.event_year}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C46] leading-tight">
            {event.title}
          </h1>

          <p className="text-base sm:text-lg text-[#263442] leading-relaxed">
            {event.short_description}
          </p>

          <div className="flex flex-wrap gap-5 pt-2 text-sm text-[#263442]">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#147DB5]" />
              <strong>Schedule:</strong> {event.event_date_label}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#147DB5]" />
              <strong>Venue:</strong> {event.location}
            </span>
          </div>

          <div className="pt-2">
            <ShareButtons title={event.title} path={`/events/${event.slug}`} />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-xl border border-[#dce4ec] bg-[#102C46] shadow-sm">
            <Image
              src={event.poster_url || '/images/placeholders/event-default.svg'}
              alt={`${event.title} Poster`}
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-10">
          {/* Competition / Event Details */}
          <section id="details" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#147DB5]" />
              Competition &amp; Event Details
            </h2>
            <div className="rounded-lg border border-[#dce4ec] bg-white p-6">
              <MarkdownProse content={event.full_description} />
            </div>
          </section>

          {/* Proposition & Prop Drafter (for Intra Mediation Competition or applicable events) */}
          {(event.proposition_details || event.prop_drafter) && (
            <section id="proposition" className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-[#147DB5]" />
                Proposition &amp; Prop Drafter
              </h2>
              <div className="rounded-lg border border-[#147DB5]/30 bg-[#EAF4FA] p-6 space-y-3">
                {event.prop_drafter && (
                  <p className="text-sm font-semibold text-[#102C46]">
                    {event.prop_drafter}
                  </p>
                )}
                {event.proposition_details && (
                  <MarkdownProse content={event.proposition_details} />
                )}
              </div>
            </section>
          )}

          {/* Rules & Regulations */}
          {event.rules_regulations && (
            <section id="rules" className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-[#147DB5]" />
                Rules &amp; Regulations
              </h2>
              <div className="rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-6">
                <MarkdownProse content={event.rules_regulations} />
              </div>
            </section>
          )}

          {/* Glimpses of Previous Edition */}
          {event.glimpses && event.glimpses.length > 0 && (
            <section id="glimpses" className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2">
                <Images className="h-5 w-5 text-[#147DB5]" />
                Glimpses of Previous Edition
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {event.glimpses.map((g, idx) => (
                  <figure
                    key={idx}
                    className="overflow-hidden rounded-lg border border-[#dce4ec] bg-white"
                  >
                    <div className="relative h-48 w-full bg-[#102C46]">
                      <Image
                        src={g.image_url || '/images/placeholders/event-default.svg'}
                        alt={g.caption}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="p-4 text-xs text-[#263442]">
                      <span className="block font-semibold text-[#147DB5] mb-1">
                        {g.edition}
                      </span>
                      {g.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Registration */}
          <section id="registration" className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#102C46]">
              Registration
            </h2>
            {event.registration_details && (
              <p className="text-sm text-[#718096]">{event.registration_details}</p>
            )}
            <EventRegistrationForm
              eventId={event.id}
              eventTitle={event.title}
              registrationOpen={event.registration_open}
              externalLink={event.registration_link}
            />
          </section>

          {/* Results / Archives */}
          {event.results_archive && event.results_archive.length > 0 && (
            <section id="results" className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2">
                <Award className="h-5 w-5 text-[#147DB5]" />
                Results &amp; Edition Archives
              </h2>
              <div className="space-y-4">
                {event.results_archive.map((res, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#dce4ec] bg-white p-5"
                  >
                    <h3 className="font-serif text-lg font-bold text-[#102C46]">
                      {res.edition}
                    </h3>
                    <p className="mt-1 text-sm text-[#718096]">{res.summary}</p>
                    <p className="mt-2 inline-block rounded bg-[#EAF4FA] px-3 py-1 text-xs font-semibold text-[#102C46]">
                      {res.winner_placeholder}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar: Important Dates & Other Events */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-6">
            <h3 className="font-serif text-lg font-bold text-[#102C46] mb-4">
              Important Dates
            </h3>
            {event.important_dates.length === 0 ? (
              <p className="text-xs text-[#718096]">
                Schedule to be announced via Admin Dashboard.
              </p>
            ) : (
              <ul className="space-y-3">
                {event.important_dates.map((item, idx) => (
                  <li
                    key={idx}
                    className="border-b border-[#dce4ec] pb-3 last:border-b-0 last:pb-0"
                  >
                    <p className="text-xs font-semibold text-[#102C46]">
                      {item.label}
                    </p>
                    <p className="text-sm font-medium text-[#147DB5] mt-0.5">
                      {item.date}
                    </p>
                    {item.note && (
                      <p className="text-xs text-[#718096] mt-0.5">{item.note}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-[#dce4ec] bg-white p-6">
            <h3 className="font-serif text-lg font-bold text-[#102C46] mb-4">
              Quick Section Jump
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#details" className="text-[#147DB5] hover:underline">
                  Competition Details
                </a>
              </li>
              {event.rules_regulations && (
                <li>
                  <a href="#rules" className="text-[#147DB5] hover:underline">
                    Rules &amp; Regulations
                  </a>
                </li>
              )}
              {(event.proposition_details || event.prop_drafter) && (
                <li>
                  <a href="#proposition" className="text-[#147DB5] hover:underline">
                    Proposition &amp; Prop Drafter
                  </a>
                </li>
              )}
              <li>
                <a href="#registration" className="text-[#147DB5] hover:underline">
                  Registration
                </a>
              </li>
              {event.results_archive.length > 0 && (
                <li>
                  <a href="#results" className="text-[#147DB5] hover:underline">
                    Results &amp; Archives
                  </a>
                </li>
              )}
            </ul>
          </div>

          {otherEvents.length > 0 && (
            <div className="rounded-lg border border-[#dce4ec] bg-white p-6">
              <h3 className="font-serif text-lg font-bold text-[#102C46] mb-4">
                Other CRADR Events
              </h3>
              <ul className="space-y-3">
                {otherEvents.map((other) => (
                  <li key={other.id} className="border-b border-[#F5F7FA] pb-3 last:border-b-0 last:pb-0">
                    <Link
                      href={`/events/${other.slug}`}
                      className="text-sm font-semibold text-[#102C46] hover:text-[#147DB5] transition-colors"
                    >
                      {other.title}
                    </Link>
                    <p className="text-xs text-[#718096] mt-0.5">{other.event_date_label}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function EventDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading event details...</div>}>
        <EventDetailContent params={props.params} />
      </Suspense>
    </PublicShell>
  );
}
