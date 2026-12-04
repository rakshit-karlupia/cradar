import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, ArrowRight, Search } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getEvents } from '@/lib/data/repository';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Events & Competitions',
  description:
    'Explore CRADR competitions, conferences, seminars, and workshops at NUSRL, Ranchi including SEMC, NUSRL National Mediation Competition, and Intra Mediation Competition.',
};

async function EventsContent({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const activeType = params.type || 'all';
  const activeStatus = params.status || 'all';
  const query = params.q || '';

  const events = await getEvents({
    type: activeType,
    status: activeStatus,
    search: query,
  });

  const types = [
    { label: 'All Events', value: 'all' },
    { label: 'Competitions', value: 'competition' },
    { label: 'Conferences', value: 'conference' },
    { label: 'Seminars', value: 'seminar' },
    { label: 'Workshops', value: 'workshop' },
  ];

  const statuses = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Upcoming', value: 'upcoming' },
    { label: 'Ongoing', value: 'ongoing' },
    { label: 'Completed', value: 'completed' },
  ];

  const buildUrl = (nextType: string, nextStatus: string) => {
    const sp = new URLSearchParams();
    if (nextType !== 'all') sp.set('type', nextType);
    if (nextStatus !== 'all') sp.set('status', nextStatus);
    if (query) sp.set('q', query);
    const qs = sp.toString();
    return qs ? `/events?${qs}` : '/events';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Events' }]} />

      <div className="border-b border-[#dce4ec] pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
          Competitions, Conferences &amp; Capacity Building
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
          Events at NUSRL CRADR
        </h1>
        <p className="mt-3 max-w-3xl text-base text-[#718096] leading-relaxed">
          Flagship national mediation and writing competitions, intra-university selection
          rounds, seminars, and ADR training workshops hosted by CRADR, NUSRL Ranchi.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {types.map((t) => (
            <Link
              key={t.value}
              href={buildUrl(t.value, activeStatus)}
              className={cn(
                'rounded-md px-3.5 py-2 text-xs font-semibold transition-colors',
                activeType === t.value
                  ? 'bg-[#102C46] text-white'
                  : 'border border-[#dce4ec] bg-white text-[#263442] hover:border-[#147DB5]'
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            {statuses.map((s) => (
              <Link
                key={s.value}
                href={buildUrl(activeType, s.value)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  activeStatus === s.value
                    ? 'bg-[#EAF4FA] text-[#147DB5] border border-[#147DB5]/40'
                    : 'text-[#718096] hover:text-[#102C46]'
                )}
              >
                {s.label}
              </Link>
            ))}
          </div>

          <form action="/events" method="get" className="relative">
            {activeType !== 'all' && <input type="hidden" name="type" value={activeType} />}
            {activeStatus !== 'all' && <input type="hidden" name="status" value={activeStatus} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#718096]" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search events..."
              className="rounded-md border border-[#dce4ec] bg-[#F5F7FA] pl-8 pr-3 py-1.5 text-xs text-[#263442] focus:border-[#147DB5] focus:bg-white focus:outline-none"
            />
          </form>
        </div>
      </div>

      {/* Events Grid */}
      {events.length === 0 ? (
        <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-12 text-center">
          <p className="font-serif text-xl font-bold text-[#102C46]">No matching events found</p>
          <p className="mt-2 text-sm text-[#718096]">
            Try clearing your category or status filters to view all CRADR initiatives.
          </p>
          <Link
            href="/events"
            className="mt-5 inline-flex items-center rounded-md bg-[#147DB5] px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#dce4ec] bg-white shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="relative h-52 w-full bg-[#102C46]">
                <Image
                  src={event.poster_url || '/images/placeholders/event-default.svg'}
                  alt={event.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="rounded bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#102C46]">
                    {event.status}
                  </span>
                  <span className="rounded bg-[#147DB5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                    {event.event_type}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#718096]">
                  <span className="inline-flex items-center gap-1 text-[#147DB5] font-medium">
                    <Calendar className="h-3.5 w-3.5" />
                    {event.event_date_label}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {event.location}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-xl font-bold text-[#102C46] leading-snug">
                  <Link href={`/events/${event.slug}`} className="hover:text-[#147DB5] transition-colors">
                    {event.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[#718096] flex-1">
                  {event.short_description}
                </p>

                <div className="mt-6 pt-4 border-t border-[#F5F7FA] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#263442]">
                    {event.registration_open ? 'Registration Open' : 'Details & Archive'}
                  </span>
                  <Link
                    href={`/events/${event.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#102C46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#147DB5] transition-colors"
                  >
                    View Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EventsPage(props: {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading events...</div>}>
        <EventsContent searchParams={props.searchParams} />
      </Suspense>
    </PublicShell>
  );
}
