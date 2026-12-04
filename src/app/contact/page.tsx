import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ContactForm } from '@/components/forms/ContactForm';
import { getSiteSettings } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Contact CRADR — NUSRL, Ranchi',
  description:
    'Official mailing address, email contact (cradr@nusrlranchi.ac.in), university office numbers, and enquiry form for NUSRL CRADR, Ranchi.',
};

async function ContactContent() {
  await connection();
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} />

      <div className="border-b border-[#dce4ec] pb-8 mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
          Institutional Secretariat
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
          Contact CRADR, NUSRL Ranchi
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#718096] leading-relaxed">
          Reach out to the Centre for Research in Alternative Dispute Resolution for
          academic collaborations, competition queries, or editorial correspondence.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-7 space-y-5">
            <h2 className="font-serif text-2xl font-bold text-[#102C46]">
              Official Contact Information
            </h2>

            <div className="space-y-4 text-sm text-[#263442]">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#147DB5] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102C46]">Mailing Address</p>
                  <p className="mt-1 leading-relaxed">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#147DB5] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102C46]">Official Centre Email</p>
                  <a
                    href={`mailto:${settings.official_email}`}
                    className="mt-1 inline-block text-[#147DB5] font-medium hover:underline"
                  >
                    {settings.official_email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#147DB5] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102C46]">University Office</p>
                  <p className="mt-1">{settings.university_phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ExternalLink className="h-5 w-5 text-[#147DB5] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102C46]">Official University Portal</p>
                  <a
                    href={settings.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-[#147DB5] hover:underline"
                  >
                    {settings.website_url}
                  </a>
                </div>
              </div>
            </div>

            <div className="border-t border-[#dce4ec] pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-3">
                Social Media Channels
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(settings.social_links).map(
                  ([key, url]) =>
                    url && (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-[#dce4ec] bg-white px-3 py-1.5 text-xs font-semibold capitalize text-[#102C46] hover:border-[#147DB5] hover:text-[#147DB5]"
                      >
                        {key}
                      </a>
                    )
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-serif text-2xl font-bold text-[#102C46] mb-4">
            Send an Enquiry
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading contact details...</div>}>
        <ContactContent />
      </Suspense>
    </PublicShell>
  );
}
