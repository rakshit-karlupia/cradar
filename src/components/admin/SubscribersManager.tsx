'use client';

import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { NewsletterSubscriber } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { formatDisplayDate } from '@/lib/utils';

export function SubscribersManager({
  initialSubscribers,
  canEdit,
}: {
  initialSubscribers: NewsletterSubscriber[];
  canEdit: boolean;
}) {
  const [items, setItems] = useState<NewsletterSubscriber[]>(initialSubscribers);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(null);
  const [saving, setSaving] = useState(false);

  function exportCsv() {
    const header = 'email,name,status,subscribed_at\n';
    const rows = items
      .map((s) => `"${s.email}","${s.name}","${s.status}","${s.subscribed_at}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cradr-newsletter-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/subscribers?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        setItems((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      }
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#102C46]">
            Newsletter Subscribers ({items.length})
          </h1>
          <p className="text-sm text-[#718096]">
            View and export verified newsletter mailing list subscribers.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={items.length === 0}
          className="inline-flex items-center gap-2 rounded-md border border-[#dce4ec] bg-white px-4 py-2 text-xs font-semibold text-[#102C46] hover:border-[#147DB5] disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#147DB5]" /> Export CSV
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-[#dce4ec] bg-white p-10 text-center text-sm text-[#718096]">
          No newsletter subscribers yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#dce4ec] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F7FA] text-xs uppercase text-[#718096]">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Subscribed On</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F7FA]">
              {items.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-4 py-3 font-medium text-[#102C46]">{sub.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold uppercase text-emerald-700">
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#718096]">
                    {formatDisplayDate(sub.subscribed_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sub)}
                        aria-label={`Remove ${sub.email}`}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Subscriber"
        message={`Remove ${deleteTarget?.email} from the newsletter list?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
