'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import type { ArchiveEntry } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { FileUploadField } from './FileUploadField';
import { slugify } from '@/lib/utils';

export function ArchivesManager({
  initialItems,
  canEdit,
}: {
  initialItems: ArchiveEntry[];
  canEdit: boolean;
}) {
  const [items, setItems] = useState<ArchiveEntry[]>(initialItems);
  const [editing, setEditing] = useState<Partial<ArchiveEntry> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArchiveEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/archives');
    if (res.ok) {
      const data = (await res.json()) as { archives: ArchiveEntry[] };
      setItems(data.archives);
    }
  }

  function startNew() {
    setError(null);
    setFeedback(null);
    setEditing({
      title: '',
      slug: '',
      archive_category: 'competition',
      year: new Date().getFullYear(),
      date_label: '',
      summary: '',
      details: '',
      reference_url: '',
      document_url: '',
      image_url: '',
      publish_status: 'published',
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/archives', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editing,
          slug: editing.slug?.trim() || slugify(editing.title || ''),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save archive entry.');
        return;
      }
      await refresh();
      setEditing(null);
      setFeedback('Archive entry saved.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/archives?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        await refresh();
        setFeedback('Archive entry deleted.');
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
            Manage Archives
          </h1>
          <p className="text-sm text-[#718096]">
            Maintain historical records of events, competitions, workshops, newsletters, and blogs.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e6594] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Archive Entry
          </button>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[#147DB5]/40 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#F5F7FA] pb-3">
            <h2 className="font-serif text-xl font-bold text-[#102C46]">
              {editing.id ? 'Edit Archive Entry' : 'Add Archive Entry'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-[#718096] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Category *
              </label>
              <select
                value={editing.archive_category || 'competition'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    archive_category: e.target.value as ArchiveEntry['archive_category'],
                  })
                }
                className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
              >
                <option value="event">Previous Event</option>
                <option value="competition">Previous Competition</option>
                <option value="workshop">Previous Workshop</option>
                <option value="newsletter">Previous Newsletter</option>
                <option value="blog">Previous Blog</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Date Label *
              </label>
              <input
                type="text"
                required
                value={editing.date_label || ''}
                onChange={(e) => setEditing({ ...editing, date_label: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Year *
              </label>
              <input
                type="number"
                required
                value={editing.year || 2025}
                onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })}
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Summary *
            </label>
            <textarea
              rows={2}
              required
              value={editing.summary || ''}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Reference URL (Optional)
              </label>
              <input
                type="text"
                value={editing.reference_url || ''}
                onChange={(e) =>
                  setEditing({ ...editing, reference_url: e.target.value })
                }
                placeholder="/events/..."
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>
            <FileUploadField
              label="Document PDF (Optional)"
              kind="document"
              accept=".pdf,application/pdf"
              value={editing.document_url || ''}
              onChange={(url) => setEditing({ ...editing, document_url: url })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#102C46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Archive Entry'}
            </button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-[#dce4ec] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] text-xs uppercase text-[#718096]">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F7FA]">
            {items.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-medium text-[#102C46]">{a.title}</td>
                <td className="px-4 py-3 text-xs capitalize text-[#147DB5]">
                  {a.archive_category}
                </td>
                <td className="px-4 py-3 text-xs">{a.year}</td>
                <td className="px-4 py-3 text-right">
                  {canEdit && (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(a)}
                        className="rounded p-1.5 text-[#147DB5] hover:bg-[#EAF4FA] cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Archive Entry"
        message={`Delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
