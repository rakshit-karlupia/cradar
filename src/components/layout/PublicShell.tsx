import { Suspense } from 'react';
import { getSiteSettings } from '@/lib/data/repository';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { INITIAL_SEED_DATA } from '@/lib/data/seed-data';

async function HeaderWithSettings() {
  const settings = await getSiteSettings();
  return (
    <SiteHeader
      officialEmail={settings.official_email}
      websiteUrl={settings.website_url}
    />
  );
}

async function FooterWithSettings() {
  const settings = await getSiteSettings();
  return <SiteFooter settings={settings} />;
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Suspense fallback={<div className="h-[116px] w-full bg-white border-b border-[#dce4ec]" />}>
        <HeaderWithSettings />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Suspense fallback={<SiteFooter settings={INITIAL_SEED_DATA.site_settings} />}>
        <FooterWithSettings />
      </Suspense>
    </div>
  );
}
