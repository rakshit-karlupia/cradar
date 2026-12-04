import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FileText,
  Calendar,
  Newspaper,
  Gavel,
  Inbox,
  Mail,
  Bell,
  Users,
  ArrowRight,
} from 'lucide-react';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { getAdminOverview } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Admin Overview',
  robots: { index: false, follow: false },
};

export default function AdminOverviewPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const overview = await getAdminOverview();
        const cards = [
          {
            label: 'Published Blogs',
            value: overview.counts.publishedPosts,
            sub: `${overview.counts.draftPosts} draft(s)`,
            href: '/admin/blogs',
            icon: FileText,
          },
          {
            label: 'Events & Competitions',
            value: overview.counts.events,
            sub: `${overview.counts.eventRegistrations} registration(s)`,
            href: '/admin/events',
            icon: Calendar,
          },
          {
            label: 'Newsletters',
            value: overview.counts.newsletters,
            sub: 'PDF archive editions',
            href: '/admin/newsletters',
            icon: Newspaper,
          },
          {
            label: 'Judgement Digests',
            value: overview.counts.digests,
            sub: 'Published & draft',
            href: '/admin/digests',
            icon: Gavel,
          },
          {
            label: 'Pending Submissions',
            value: overview.counts.pendingSubmissions,
            sub: 'Editorial review queue',
            href: '/admin/submissions',
            icon: Inbox,
          },
          {
            label: 'New Enquiries',
            value: overview.counts.newEnquiries,
            sub: 'Contact form inbox',
            href: '/admin/enquiries',
            icon: Mail,
          },
          {
            label: 'Active Subscribers',
            value: overview.counts.activeSubscribers,
            sub: 'Newsletter mailing list',
            href: '/admin/subscribers',
            icon: Bell,
          },
          {
            label: 'Team, Board & Alumni',
            value: 'Manage',
            sub: 'Profiles & biographies',
            href: '/admin/people',
            icon: Users,
          },
        ];

        return (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dce4ec] pb-6">
              <div>
                <h1 className="font-serif text-3xl font-bold text-[#102C46]">
                  Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-[#718096]">
                  Signed in as <strong>{admin.full_name}</strong> ({admin.role.replace('_', ' ')}).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/admin/blogs"
                  className="rounded-md bg-[#147DB5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e6594]"
                >
                  + New Blog Article
                </Link>
                <Link
                  href="/admin/events"
                  className="rounded-md bg-[#102C46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#147DB5]"
                >
                  + New Event
                </Link>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.label}
                    href={card.href}
                    className="rounded-lg border border-[#dce4ec] bg-white p-5 hover:border-[#147DB5] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                        {card.label}
                      </span>
                      <Icon className="h-4 w-4 text-[#147DB5]" />
                    </div>
                    <p className="mt-2 font-serif text-2xl font-bold text-[#102C46]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-[#718096]">{card.sub}</p>
                  </Link>
                );
              })}
            </div>

            {/* Recent Submissions & Enquiries */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-[#dce4ec] bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg font-bold text-[#102C46]">
                    Recent Blog Submissions
                  </h2>
                  <Link
                    href="/admin/submissions"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#147DB5] hover:underline"
                  >
                    Review All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {overview.recentSubmissions.length === 0 ? (
                  <p className="text-sm text-[#718096]">No submissions yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {overview.recentSubmissions.map((sub) => (
                      <li
                        key={sub.id}
                        className="flex items-start justify-between gap-3 border-b border-[#F5F7FA] pb-3 last:border-b-0"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#102C46] line-clamp-1">
                            {sub.article_title}
                          </p>
                          <p className="text-xs text-[#718096]">
                            {sub.full_name} · {sub.institution}
                          </p>
                        </div>
                        <span className="rounded bg-[#EAF4FA] px-2 py-0.5 text-[11px] font-semibold capitalize text-[#147DB5] shrink-0">
                          {sub.status.replace('_', ' ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg border border-[#dce4ec] bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg font-bold text-[#102C46]">
                    Recent Contact Enquiries
                  </h2>
                  <Link
                    href="/admin/enquiries"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#147DB5] hover:underline"
                  >
                    Open Inbox <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {overview.recentEnquiries.length === 0 ? (
                  <p className="text-sm text-[#718096]">No enquiries received yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {overview.recentEnquiries.map((enq) => (
                      <li
                        key={enq.id}
                        className="flex items-start justify-between gap-3 border-b border-[#F5F7FA] pb-3 last:border-b-0"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#102C46] line-clamp-1">
                            {enq.subject}
                          </p>
                          <p className="text-xs text-[#718096]">
                            {enq.full_name} ({enq.email})
                          </p>
                        </div>
                        <span className="rounded bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-semibold capitalize text-[#102C46] shrink-0">
                          {enq.status.replace('_', ' ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        );
      }}
    />
  );
}
