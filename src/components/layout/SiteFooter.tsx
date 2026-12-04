import Link from 'next/link';
import Image from 'next/image';
import { Mail, MapPin, Phone, ExternalLink, ArrowUpRight } from 'lucide-react';
import type { SiteSettings } from '@/types/database';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = 2026;

  return (
    <footer className="bg-[#102C46] text-white border-t border-[#147DB5]/30 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: CRADR Branding */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-16 rounded-md bg-[#0D72B9] overflow-hidden border border-white/15 shrink-0">
                <Image
                  src="/images/cradr-logo.jpg"
                  alt="NUSRL CRADR Logo"
                  width={64}
                  height={48}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-serif text-lg font-bold text-white leading-tight">
                  NUSRL CRADR
                </p>
                <p className="text-xs text-[#EAF4FA]/75">
                  Ranchi, Jharkhand
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#EAF4FA]/80">
              {settings.about_summary}
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings.social_links.linkedin && (
                <a
                  href={settings.social_links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/20 px-2.5 py-1 text-xs text-[#EAF4FA] hover:border-[#147DB5] hover:bg-[#147DB5] transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {settings.social_links.instagram && (
                <a
                  href={settings.social_links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/20 px-2.5 py-1 text-xs text-[#EAF4FA] hover:border-[#147DB5] hover:bg-[#147DB5] transition-colors"
                >
                  Instagram
                </a>
              )}
              {settings.social_links.twitter && (
                <a
                  href={settings.social_links.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/20 px-2.5 py-1 text-xs text-[#EAF4FA] hover:border-[#147DB5] hover:bg-[#147DB5] transition-colors"
                >
                  X
                </a>
              )}
              {settings.social_links.youtube && (
                <a
                  href={settings.social_links.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/20 px-2.5 py-1 text-xs text-[#EAF4FA] hover:border-[#147DB5] hover:bg-[#147DB5] transition-colors"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EAF4FA]/80">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About CRADR &amp; Team
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  The CRADR Blog
                </Link>
              </li>
              <li>
                <Link href="/judgement-digests" className="hover:text-white transition-colors">
                  Judgement Digests
                </Link>
              </li>
              <li>
                <Link href="/newsletter" className="hover:text-white transition-colors">
                  Newsletters &amp; Bulletins
                </Link>
              </li>
              <li>
                <Link href="/archives" className="hover:text-white transition-colors">
                  Institutional Archives
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-white transition-colors">
                  Search Repository
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Important Links & Submissions */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Competitions &amp; Submissions
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EAF4FA]/80">
              <li>
                <Link
                  href="/events/national-blog-writing-competition-semc"
                  className="hover:text-white transition-colors"
                >
                  National Blog Writing Competition (SEMC)
                </Link>
              </li>
              <li>
                <Link
                  href="/events/nusrl-national-mediation-competition"
                  className="hover:text-white transition-colors"
                >
                  NUSRL National Mediation Competition
                </Link>
              </li>
              <li>
                <Link
                  href="/events/intra-mediation-competition"
                  className="hover:text-white transition-colors"
                >
                  Intra Mediation Competition
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/submit"
                  className="inline-flex items-center gap-1 text-[#EAF4FA] font-medium hover:text-[#147DB5] transition-colors"
                >
                  Submit an Article <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact &amp; Enquiries
                </Link>
              </li>
              <li>
                <a
                  href={settings.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  NUSRL Official Website <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Verified Institutional Contact */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Institutional Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#EAF4FA]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#147DB5] shrink-0" />
                <a
                  href={`mailto:${settings.official_email}`}
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  {settings.official_email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                <span>{settings.university_phone}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EAF4FA]/70">
          <p>
            © {year} {settings.centre_name} · {settings.institution_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Administrator Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
