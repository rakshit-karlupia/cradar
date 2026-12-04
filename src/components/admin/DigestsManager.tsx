'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import type { JudgementDigest } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { FileUploadField } from './FileUploadField';
import { slugify } from '@/lib/utils';

export function DigestsManager({
  initialItems,
  canEdit,
}: {
  initialItems: JudgementDigest[];
  canEdit: boolean;
}) {
  const [items, setItems] = useState<JudgementDigest[]>(initialItems);
  const [editing, setEditing] = useState<Partial<JudgementDigest> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JudgementDigest | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/digests');
    if (res.ok) {
      const data = (await res.json()) as { digests: JudgementDigest[] };
      setItems(data.digests);
    }
  }

  function startNew() {
    setError(null);
    setFeedback(null);
    setEditing({
      case_title: '',
      slug: '',
      court: 'Supreme Court of India',
      case_citation: '',
      judgement_date_label: '',
      year: new Date().getFullYear(),
      legal_subject: 'Arbitration',
      case_summary: '',
      legal_analysis: '',
      pdf_url: '',
      is_featured: false,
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
      const res = await fetch('/api/admin/digests', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editing,
          slug: editing.slug?.trim() || slugify(editing.case_title || ''),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save digest.');
        return;
      }
      await refresh();
      setEditing(null);
      setFeedback('Judgement digest saved.');
    } catch {
      setError('Network error saving digest.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/digests?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        await refresh();
        setFeedback('Judgement digest deleted.');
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
            Manage Judgement Digests
          </h1>
          <p className="text-sm text-[#718096]">
            Publish structured case digests, court citations, analyses, and PDF attachments.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e6594] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Digest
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
              {editing.id ? 'Edit Judgement Digest' : 'Create Judgement Digest'}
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
                Case Title *
              </label>
              <input
                type="text"
                required
                value={editing.case_title || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    case_title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Court *
              </label>
              <input
                type="text"
                required
                value={editing.court || ''}
                onChange={(e) => setEditing({ ...editing, court: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Case Citation *
              </label>
              <input
                type="text"
                required
                value={editing.case_citation || ''}
                onChange={(e) =>
                  setEditing({ ...editing, case_citation: e.target.value })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Date Label *
                </label>
                <input
                  type="text"
                  required
                  value={editing.judgement_date_label || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, judgement_date_label: e.target.value })
                  }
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
                  value={editing.year || 2026}
                  onChange={(e) =>
                    setEditing({ ...editing, year: Number(e.target.value) })
                  }
                  className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Relevant Legal Subject *
              </label>
              <input
                type="text"
                required
                value={editing.legal_subject || ''}
                onChange={(e) =>
                  setEditing({ ...editing, legal_subject: e.target.value })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <FileUploadField
              label="PDF Attachment (Optional)"
              kind="document"
              accept=".pdf,application/pdf"
              value={editing.pdf_url || ''}
              onChange={(url) => setEditing({ ...editing, pdf_url: url })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Case Summary *
            </label>
            <textarea
              rows={3}
              required
              value={editing.case_summary || ''}
              onChange={(e) =>
                setEditing({ ...editing, case_summary: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Legal Analysis (Markdown) *
            </label>
            <textarea
              rows={6}
              required
              value={editing.legal_analysis || ''}
              onChange={(e) =>
                setEditing({ ...editing, legal_analysis: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F7FA] pt-4">
            <div className="flex items-center gap-4 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_featured)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_featured: e.target.checked })
                  }
                />
                <span>Feature on Homepage</span>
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
              {saving ? 'Saving...' : 'Save Digest'}
            </button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-[#dce4ec] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] text-xs uppercase text-[#718096]">
            <tr>
              <th className="px-4 py-3">Case Title</th>
              <th className="px-4 py-3">Court</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F7FA]">
            {items.map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3 font-medium text-[#102C46]">{d.case_title}</td>
                <td className="px-4 py-3 text-xs text-[#718096]">{d.court}</td>
                <td className="px-4 py-3 text-xs">{d.legal_subject}</td>
                <td className="px-4 py-3 text-xs">{d.year}</td>
                <td className="px-4 py-3 text-right">
                  {canEdit && (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(d)}
                        className="rounded p-1.5 text-[#147DB5] hover:bg-[#EAF4FA] cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(d)}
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
        title="Delete Judgement Digest"
        message={`Delete "${deleteTarget?.case_title}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
