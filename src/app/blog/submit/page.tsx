import type { Metadata } from 'next';
import { CheckCircle, FileWarning, Scale } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { BlogSubmissionForm } from '@/components/forms/BlogSubmissionForm';

export const metadata: Metadata = {
  title: 'Blog Submissions & Editorial Guidelines',
  description:
    'Submit original legal research articles and case comments on arbitration, mediation, and negotiation to the NUSRL CRADR Blog.',
};

export default function BlogSubmitPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Blog', href: '/blog' },
            { label: 'Submit Article' },
          ]}
        />

        <div className="border-b border-[#dce4ec] pb-8 mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
            Rolling Call for Submissions
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46]">
            Blog Submission Portal
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#718096] leading-relaxed">
            CRADR, NUSRL Ranchi welcomes analytical manuscripts, case comments, and
            practitioner essays from students, academics, and ADR professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* Submission Guidelines */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-7 space-y-5">
              <h2 className="font-serif text-2xl font-bold text-[#102C46] flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#147DB5]" />
                Submission Guidelines
              </h2>
              <ul className="space-y-3 text-sm text-[#263442]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                  <span>
                    <strong>Themes:</strong> Contemporary developments in domestic or
                    international Arbitration, Mediation, Negotiation, Conciliation,
                    and ODR.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                  <span>
                    <strong>Word Limit:</strong> 1,200 – 2,200 words (excluding
                    endnotes or hyperlinks).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                  <span>
                    <strong>Co-authorship:</strong> Up to two co-authors permitted per
                    submission.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                  <span>
                    <strong>Citations:</strong> Relevant authorities must be
                    hyperlinked in-text or formatted uniformly (OSCOLA / Bluebook).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="h-4 w-4 text-[#147DB5] shrink-0 mt-1" />
                  <span>
                    <strong>Anonymity:</strong> Do not include your name or
                    institution inside the uploaded manuscript for double-blind review.
                  </span>
                </li>
              </ul>

              <div className="rounded-lg border border-[#147DB5]/30 bg-white p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#102C46] flex items-center gap-1.5">
                  <FileWarning className="h-4 w-4 text-[#147DB5]" />
                  File-Format Restrictions
                </p>
                <p className="text-xs text-[#718096] leading-relaxed">
                  Accepted formats: <strong>.doc</strong>, <strong>.docx</strong>, or{' '}
                  <strong>.pdf</strong> up to <strong>10 MB</strong>. Editorial queries
                  may be addressed to{' '}
                  <a
                    href="mailto:cradr@nusrlranchi.ac.in"
                    className="text-[#147DB5] font-medium hover:underline"
                  >
                    cradr@nusrlranchi.ac.in
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#dce4ec] bg-white p-6">
              <h3 className="font-serif text-lg font-bold text-[#102C46] mb-3">
                Editorial Workflow Stages
              </h3>
              <ol className="space-y-2 text-xs sm:text-sm text-[#263442] list-decimal pl-5">
                <li>Submitted &amp; logged by Secretariat</li>
                <li>Under Review by CRADR Editorial Board</li>
                <li>Accepted, Revisions Required, or Declined</li>
                <li>Copy-editing &amp; Publication on The CRADR Blog</li>
              </ol>
            </div>
          </aside>

          {/* Submission Form */}
          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold text-[#102C46] mb-4">
              Submit Manuscript
            </h2>
            <BlogSubmissionForm />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
