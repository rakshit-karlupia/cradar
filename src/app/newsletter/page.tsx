import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { NewsletterViewer } from '@/components/newsletter/NewsletterViewer';
import { NewsletterSubscribeForm } from '@/components/ui/NewsletterSubscribeForm';
import { getNewsletters } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Newsletters & ADR Bulletins',
  description:
    'Read the latest NUSRL CRADR newsletter online, browse previous editions, and download PDF archives covering Indian and international ADR updates.',
};

async function NewsletterContent() {
  await connection();
  const newsletters = await getNewsletters();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Newsletter' }]} />

      <div className="border-b border-[#dce4ec] pb-8 mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
          Periodic Legal Updates
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
          CRADR Newsletters &amp; Archives
        </h1>
        <p className="mt-3 max-w-3xl text-base text-[#718096] leading-relaxed">
          Periodic round-ups of arbitration and mediation jurisprudence, statutory
          amendments, institutional developments, and NUSRL CRADR centre activities.
        </p>
      </div>

      <NewsletterViewer newsletters={newsletters} />

      {/* Newsletter Subscription Banner */}
      <section className="mt-14 rounded-xl bg-[#EAF4FA] border border-[#dce4ec] p-8 sm:p-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-serif text-2xl font-bold text-[#102C46]">
              Subscribe for Future Editions
            </h2>
            <p className="mt-2 text-sm text-[#263442]">
              Receive new CRADR newsletters and competition bulletins directly in your inbox.
            </p>
          </div>
          <div className="lg:col-span-6">
            <NewsletterSubscribeForm variant="light" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default function NewsletterPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading newsletters...</div>}>
        <NewsletterContent />
      </Suspense>
    </PublicShell>
  );
}
