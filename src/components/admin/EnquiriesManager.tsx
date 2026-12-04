'use client';

import { useState } from 'react';
import { Trash2, CheckCircle2 } from 'lucide-react';
import type { ContactEnquiry, EnquiryStatus } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { formatDisplayDate } from '@/lib/utils';

export function EnquiriesManager({
  initialEnquiries,
  canEdit,
}: {
  initialEnquiries: ContactEnquiry[];
  canEdit: boolean;
}) {
  const [items, setItems] = useState<ContactEnquiry[]>(initialEnquiries);
  const [deleteTarget, setDeleteTarget] = useState<ContactEnquiry | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function updateStatus(id: string, status: EnquiryStatus) {
    setFeedback(null);
    const res = await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { enquiry: ContactEnquiry };
      setItems((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      setFeedback('Enquiry status updated.');
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/enquiries?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        setItems((prev) => prev.filter((e) => e.id !== deleteTarget.id));
        setFeedback('Enquiry deleted.');
      }
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#102C46]">
          Contact Form Enquiries
        </h1>
        <p className="text-sm text-[#718096]">
          Review incoming enquiries from students, universities, and practitioners.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-lg border border-[#dce4ec] bg-white p-10 text-center text-sm text-[#718096]">
          No contact enquiries received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((enq) => (
            <div
              key={enq.id}
              className="rounded-xl border border-[#dce4ec] bg-white p-6 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#102C46]">
                    {enq.subject}
                  </h2>
                  <p className="text-xs text-[#718096]">
                    From <strong>{enq.full_name}</strong> ({enq.email})
                    {enq.organization ? ` · ${enq.organization}` : ''} ·{' '}
                    {formatDisplayDate(enq.created_at)}
                  </p>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-2">
                    <select
                      value={enq.status}
                      onChange={(e) =>
                        updateStatus(enq.id, e.target.value as EnquiryStatus)
                      }
                      className="rounded border border-[#dce4ec] bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(enq)}
                      aria-label="Delete enquiry"
                      className="rounded p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-[#263442] leading-relaxed bg-[#F5F7FA] rounded-md p-3.5">
                {enq.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        message={`Delete enquiry "${deleteTarget?.subject}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
