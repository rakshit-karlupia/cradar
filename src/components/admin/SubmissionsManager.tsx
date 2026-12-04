'use client';

import { useState } from 'react';
import { FileDown, CheckCircle2 } from 'lucide-react';
import type { BlogSubmission, SubmissionStatus } from '@/types/database';
import { formatDisplayDate } from '@/lib/utils';

const STATUS_OPTIONS: SubmissionStatus[] = [
  'submitted',
  'under_review',
  'accepted',
  'revisions_required',
  'rejected',
  'published',
];

export function SubmissionsManager({
  initialSubmissions,
}: {
  initialSubmissions: BlogSubmission[];
}) {
  const [items, setItems] = useState<BlogSubmission[]>(initialSubmissions);
  const [filter, setFilter] = useState<'all' | SubmissionStatus>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function updateSubmission(
    id: string,
    status: SubmissionStatus,
    reviewer_notes: string
  ) {
    setSavingId(id);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, reviewer_notes }),
      });
      if (res.ok) {
        const data = (await res.json()) as { submission: BlogSubmission };
        setItems((prev) => prev.map((s) => (s.id === id ? data.submission : s)));
        setFeedback(`Updated submission status to "${status.replace('_', ' ')}".`);
      }
    } finally {
      setSavingId(null);
    }
  }

  const filtered = items.filter((s) => filter === 'all' || s.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#102C46]">
          Review Blog Submissions
        </h1>
        <p className="text-sm text-[#718096]">
          Download submitted manuscripts, record editorial notes, and update review statuses.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            filter === 'all'
              ? 'bg-[#102C46] text-white'
              : 'border border-[#dce4ec] bg-white text-[#263442]'
          }`}
        >
          All ({items.length})
        </button>
        {STATUS_OPTIONS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
              filter === st
                ? 'bg-[#102C46] text-white'
                : 'border border-[#dce4ec] bg-white text-[#263442]'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#dce4ec] bg-white p-10 text-center text-sm text-[#718096]">
          No submissions match the selected status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => (
            <SubmissionCard
              key={sub.id}
              submission={sub}
              saving={savingId === sub.id}
              onSave={updateSubmission}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SubmissionCard({
  submission,
  saving,
  onSave,
}: {
  submission: BlogSubmission;
  saving: boolean;
  onSave: (id: string, status: SubmissionStatus, notes: string) => void;
}) {
  const [status, setStatus] = useState<SubmissionStatus>(submission.status);
  const [notes, setNotes] = useState(submission.reviewer_notes || '');

  return (
    <div className="rounded-xl border border-[#dce4ec] bg-white p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <span className="rounded bg-[#EAF4FA] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#147DB5]">
            {submission.category_slug}
          </span>
          <h2 className="mt-2 font-serif text-xl font-bold text-[#102C46]">
            {submission.article_title}
          </h2>
          <p className="text-xs text-[#718096] mt-1">
            By <strong>{submission.full_name}</strong> ({submission.email}) ·{' '}
            {submission.institution} · Submitted {formatDisplayDate(submission.submitted_at)}
          </p>
        </div>

        <a
          href={submission.document_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-[#dce4ec] bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#102C46] hover:border-[#147DB5] shrink-0"
        >
          <FileDown className="h-4 w-4 text-[#147DB5]" />
          {submission.document_name || 'Download Manuscript'}
        </a>
      </div>

      <p className="text-sm text-[#263442] leading-relaxed bg-[#F5F7FA] rounded-md p-3.5">
        {submission.abstract}
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-end pt-2 border-t border-[#F5F7FA]">
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
            Review Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
            className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm capitalize"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-7">
          <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
            Reviewer Notes
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Editorial remarks or revision feedback..."
            className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(submission.id, status, notes)}
            className="w-full rounded-md bg-[#102C46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#147DB5] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
}
