'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Newspaper,
  Gavel,
  Archive,
  Users,
  Inbox,
  Mail,
  Bell,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import type { AdminUser } from '@/types/database';
import { cn } from '@/lib/utils';

const ADMIN_LINKS = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Blogs & Articles', href: '/admin/blogs', icon: FileText },
  { label: 'Events & Registrations', href: '/admin/events', icon: Calendar },
  { label: 'Newsletters', href: '/admin/newsletters', icon: Newspaper },
  { label: 'Judgement Digests', href: '/admin/digests', icon: Gavel },
  { label: 'Archives', href: '/admin/archives', icon: Archive },
  { label: 'Team, Board & Alumni', href: '/admin/people', icon: Users },
  { label: 'Blog Submissions', href: '/admin/submissions', icon: Inbox },
  { label: 'Contact Enquiries', href: '/admin/enquiries', icon: Mail },
  { label: 'Subscribers', href: '/admin/subscribers', icon: Bell },
  { label: 'Site & Homepage Settings', href: '/admin/settings', icon: Settings },
];

export function AdminShell({
  admin,
  authMode,
  children,
}: {
  admin: AdminUser;
  authMode: 'supabase' | 'local';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col bg-[#E5F3FB] text-[#102C46] border-r border-[#CFE2F0] shrink-0">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-[#CFE2F0]">
          <Image
            src="/images/cradr-logo.jpg"
            alt="CRADR Logo"
            width={44}
            height={34}
            className="h-9 w-11 rounded object-cover border border-[#CFE2F0]"
          />
          <div>
            <p className="font-serif text-base font-bold text-[#102C46] leading-tight">
              CRADR Admin
            </p>
            <p className="text-[11px] text-[#5c7085]">NUSRL, Ranchi CMS</p>
          </div>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#0D72B9] text-white'
                    : 'text-[#102C46]/85 hover:bg-white/70 hover:text-[#0D72B9]'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#CFE2F0] p-4 space-y-3 text-xs">
          <div className="rounded-md bg-white/80 border border-[#CFE2F0] p-3">
            <p className="font-semibold text-[#102C46] truncate">{admin.full_name}</p>
            <p className="text-[#5c7085] truncate">{admin.email}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="rounded bg-[#0D72B9]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0D72B9]">
                {admin.role.replace('_', ' ')}
              </span>
              <span className="text-[10px] text-[#5c7085] uppercase">
                {authMode === 'supabase' ? 'Supabase' : 'Local Mode'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded border border-[#CFE2F0] bg-white px-3 py-2 text-xs font-medium text-[#102C46] hover:border-[#0D72B9]"
            >
              View Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-[#0D72B9] px-3 py-2 text-xs font-medium text-white hover:bg-red-600 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-[#102C46] text-white flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <span className="font-serif text-lg font-bold">CRADR Admin</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {ADMIN_LINKS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium',
                      active
                        ? 'bg-[#147DB5] text-white'
                        : 'text-[#EAF4FA]/80 hover:bg-white/10'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded bg-white/10 py-2 text-xs font-semibold text-white"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#dce4ec] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden rounded-md p-2 text-[#102C46] hover:bg-[#F5F7FA]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#102C46]">
              NUSRL CRADR · Content Management System
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-md border border-[#dce4ec] px-3 py-1.5 font-medium text-[#102C46] hover:border-[#147DB5]"
            >
              Public Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1 rounded-md bg-[#102C46] px-3 py-1.5 font-medium text-white hover:bg-[#147DB5] cursor-pointer"
            >
              <LogOut className="h-3 w-3" /> Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
