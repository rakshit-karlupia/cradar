'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, FileText } from 'lucide-react';
import type { Newsletter } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { FileUploadField } from './FileUploadField';
import { slugify } from '@/lib/utils';

export function NewslettersManager({
  initialItems,
  canEdit,
}: {
  initialItems: Newsletter[];
  canEdit: boolean;
}) {
  const [items, setItems] = useState<Newsletter[]>(initialItems);
  const [editing, setEditing] = useState<Partial<Newsletter> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Newsletter | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/newsletters');
    if (res.ok) {
      const data = (await res.json()) as { newsletters: Newsletter[] };
      setItems(data.newsletters);
    }
  }

  function startNew() {
    setError(null);
    setFeedback(null);
    setEditing({
      title: '',
      slug: '',
      volume_issue: '',
      publication_date_label: '',
      publication_year: new Date().getFullYear(),
      summary: '',
      pdf_url: '',
      cover_image_url: '/images/placeholders/newsletter-cover.svg',
      is_latest: false,
      publish_status: 'published',
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/newsletters', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editing,
          slug: editing.slug?.trim() || slugify(editing.title || ''),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save newsletter.');
        return;
      }
      await refresh();
      setEditing(null);
      setFeedback('Newsletter saved successfully.');
    } catch {
      setError('Network error saving newsletter.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/newsletters?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        await refresh();
        setFeedback('Newsletter deleted.');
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
            Manage Newsletters
          </h1>
          <p className="text-sm text-[#718096]">
            Upload PDF newsletters, update issue summaries, and designate the latest issue.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e6594] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Upload Newsletter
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
              {editing.id ? 'Edit Newsletter' : 'New Newsletter Issue'}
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
                Volume &amp; Issue *
              </label>
              <input
                type="text"
                required
                value={editing.volume_issue || ''}
                onChange={(e) =>
                  setEditing({ ...editing, volume_issue: e.target.value })
                }
                placeholder="Vol. IV, Issue 2"
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Publication Date Label *
              </label>
              <input
                type="text"
                required
                value={editing.publication_date_label || ''}
                onChange={(e) =>
                  setEditing({ ...editing, publication_date_label: e.target.value })
                }
                placeholder="February 2026"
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
                value={editing.publication_year || 2026}
                onChange={(e) =>
                  setEditing({ ...editing, publication_year: Number(e.target.value) })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Summary *
            </label>
            <textarea
              rows={3}
              required
              value={editing.summary || ''}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FileUploadField
              label="Newsletter PDF Document *"
              kind="document"
              accept=".pdf,application/pdf"
              value={editing.pdf_url || ''}
              onChange={(url) => setEditing({ ...editing, pdf_url: url })}
            />
            <FileUploadField
              label="Cover Image"
              kind="media"
              accept="image/*,.svg"
              value={editing.cover_image_url || ''}
              onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F7FA] pt-4">
            <div className="flex items-center gap-4 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_latest)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_latest: e.target.checked })
                  }
                />
                <span>Mark as Latest Newsletter</span>
              </label>
              <select
                value={editing.publish_status || 'published'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    publish_status: e.target.value as 'draft' | 'published',
                  })
                }
                className="rounded border border-[#dce4ec] px-2.5 py-1 text-xs"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#102C46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Newsletter'}
            </button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((nl) => (
          <div
            key={nl.id}
            className="rounded-lg border border-[#dce4ec] bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#147DB5]">{nl.volume_issue}</span>
                <div className="flex items-center gap-2">
                  {nl.is_latest && (
                    <span className="rounded bg-[#102C46] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                      Latest
                    </span>
                  )}
                  <span className="rounded bg-[#F5F7FA] px-2 py-0.5 text-[10px] uppercase text-[#718096]">
                    {nl.publish_status}
                  </span>
                </div>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-[#102C46]">
                {nl.title}
              </h3>
              <p className="text-xs text-[#718096] mt-0.5">
                {nl.publication_date_label} ({nl.publication_year})
              </p>
              <p className="mt-2 text-sm text-[#263442] line-clamp-2">{nl.summary}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#F5F7FA]">
              <a
                href={nl.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#147DB5] hover:underline"
              >
                <FileText className="h-3.5 w-3.5" /> Open PDF
              </a>
              {canEdit && (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(nl)}
                    aria-label={`Edit ${nl.title}`}
                    className="rounded p-1.5 text-[#147DB5] hover:bg-[#EAF4FA] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(nl)}
                    aria-label={`Delete ${nl.title}`}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Newsletter"
        message={`Delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
