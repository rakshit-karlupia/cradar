'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  X,
  Search,
  ExternalLink,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropdownItem {
  label: string;
  href: string;
  description?: string;
}

interface NavGroup {
  label: string;
  href: string;
  items?: DropdownItem[];
}

const NAV_ITEMS: NavGroup[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Events',
    href: '/events',
    items: [
      { label: 'All Events & Announcements', href: '/events' },
      {
        label: 'National Blog Writing Competition (SEMC)',
        href: '/events/national-blog-writing-competition-semc',
      },
      {
        label: 'NUSRL National Mediation Competition',
        href: '/events/nusrl-national-mediation-competition',
      },
      {
        label: 'Intra Mediation Competition',
        href: '/events/intra-mediation-competition',
      },
    ],
  },
  {
    label: 'Blog',
    href: '/blog',
    items: [
      { label: 'All Blogs', href: '/blog' },
      { label: "ADR Experts' Corner", href: '/blog?category=adr-experts-corner' },
      { label: 'Arbitration', href: '/blog?category=arbitration' },
      { label: 'Mediation', href: '/blog?category=mediation' },
      { label: 'Negotiation', href: '/blog?category=negotiation' },
      { label: 'Submit an Article', href: '/blog/submit' },
    ],
  },
  { label: 'Newsletter', href: '/newsletter' },
  { label: 'Judgement Digests', href: '/judgement-digests' },
  {
    label: 'Archives',
    href: '/archives',
    items: [
      { label: 'All Archives', href: '/archives' },
      { label: 'Previous Events', href: '/archives?category=event' },
      { label: 'Previous Competitions', href: '/archives?category=competition' },
      { label: 'Previous Workshops', href: '/archives?category=workshop' },
      { label: 'Previous Newsletters', href: '/archives?category=newsletter' },
      { label: 'Previous Blogs', href: '/archives?category=blog' },
    ],
  },
  {
    label: 'About Us',
    href: '/about',
    items: [
      { label: 'About CRADR', href: '/about#about-cradr' },
      { label: 'Vision & Mission', href: '/about#vision-mission' },
      { label: 'Team CRADR', href: '/about#team' },
      { label: 'Editorial Board', href: '/about#editorial-board' },
      { label: 'Alumni', href: '/about#alumni' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

export function SiteHeader({
  officialEmail = 'cradr@nusrlranchi.ac.in',
  websiteUrl = 'https://nusrlranchi.ac.in',
}: {
  officialEmail?: string;
  websiteUrl?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#dce4ec] shadow-xs">
      {/* Top Institutional Utility Bar */}
      <div className="bg-[#E5F3FB] text-[#102C46] text-xs border-b border-[#CFE2F0]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-semibold tracking-wide text-[#102C46]">
              National University of Study and Research in Law (NUSRL), Ranchi
            </span>
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[#0D72B9] hover:text-[#102C46] transition-colors"
            >
              University Portal <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`mailto:${officialEmail}`}
              className="hidden md:inline-flex items-center gap-1.5 text-[#263442] hover:text-[#0D72B9] transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-[#0D72B9]" />
              {officialEmail}
            </a>
            <Link
              href="/blog/submit"
              className="text-[#0D72B9] hover:text-[#102C46] font-semibold transition-colors"
            >
              Submit Article
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded bg-[#0D72B9] px-2.5 py-0.5 text-white hover:bg-[#095992] transition-colors"
            >
              <ShieldCheck className="h-3 w-3" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Brand & Navigation Bar */}
      <div ref={navRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* Logo & Institutional Identity */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative h-12 w-16 overflow-hidden rounded-md border border-[#cfe2f0] bg-[#0D72B9] shadow-xs">
              <Image
                src="/images/cradr-logo.jpg"
                alt="NUSRL CRADR Emblem"
                width={64}
                height={48}
                className="h-full w-full object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#102C46] group-hover:text-[#147DB5] transition-colors leading-tight">
                CRADR · NUSRL
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#718096] tracking-wide">
                Centre for Research in Alternative Dispute Resolution
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              if (!item.items) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      'px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      isActive
                        ? 'text-[#147DB5] bg-[#EAF4FA]'
                        : 'text-[#263442] hover:text-[#147DB5] hover:bg-[#F5F7FA]'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              const isOpen = openMenu === item.label;
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(isOpen ? null : item.label)}
                    className={cn(
                      'inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      isActive
                        ? 'text-[#147DB5] bg-[#EAF4FA]'
                        : 'text-[#263442] hover:text-[#147DB5] hover:bg-[#F5F7FA]'
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-150',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-1.5 w-72 z-50">
                      <div className="rounded-lg border border-[#dce4ec] bg-white p-1.5 shadow-lg">
                        {item.items.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="block rounded-md px-3 py-2 text-sm text-[#263442] hover:bg-[#EAF4FA] hover:text-[#102C46] transition-colors"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search site"
              className="ml-1 rounded-md p-2 text-[#263442] hover:bg-[#F5F7FA] hover:text-[#147DB5] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>
          </nav>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="rounded-md p-2 text-[#263442] hover:bg-[#F5F7FA]"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="rounded-md p-2 text-[#102C46] hover:bg-[#F5F7FA]"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#dce4ec] py-3">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, events, judgement digests, newsletters, or archives..."
                  className="w-full rounded-md border border-[#dce4ec] bg-[#F5F7FA] pl-9 pr-4 py-2 text-sm text-[#263442] placeholder:text-[#718096] focus:border-[#147DB5] focus:bg-white focus:outline-none"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="rounded-md bg-[#147DB5] px-4 py-2 text-sm font-medium text-white hover:bg-[#0e6594] transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#dce4ec] bg-white max-h-[80vh] overflow-y-auto">
          <nav aria-label="Mobile Navigation" className="px-4 py-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              if (!item.items) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#263442] hover:bg-[#EAF4FA] hover:text-[#102C46]"
                  >
                    {item.label}
                  </Link>
                );
              }
              const expanded = mobileExpanded === item.label;
              return (
                <div key={item.label} className="border-b border-[#F5F7FA] pb-1">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpanded(expanded ? null : item.label)
                    }
                    className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-[#263442] hover:bg-[#F5F7FA]"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 transition-transform',
                        expanded && 'rotate-180'
                      )}
                    />
                  </button>
                  {expanded && (
                    <div className="pl-4 space-y-1 pb-2">
                      {item.items.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block rounded-md px-3 py-2 text-sm text-[#718096] hover:bg-[#EAF4FA] hover:text-[#102C46]"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pt-3 flex flex-col gap-2">
              <Link
                href="/blog/submit"
                className="w-full text-center rounded-md bg-[#147DB5] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0e6594]"
              >
                Submit Blog Article
              </Link>
              <Link
                href="/admin"
                className="w-full text-center rounded-md border border-[#dce4ec] px-4 py-2.5 text-sm font-medium text-[#102C46] hover:bg-[#F5F7FA]"
              >
                Admin Dashboard
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
