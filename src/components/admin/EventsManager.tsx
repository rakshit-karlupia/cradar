'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, Users } from 'lucide-react';
import type { CradrEvent, EventRegistration } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { FileUploadField } from './FileUploadField';
import { slugify } from '@/lib/utils';

export function EventsManager({
  initialEvents,
  initialRegistrations,
  canEdit,
}: {
  initialEvents: CradrEvent[];
  initialRegistrations: EventRegistration[];
  canEdit: boolean;
}) {
  const [events, setEvents] = useState<CradrEvent[]>(initialEvents);
  const [registrations, setRegistrations] =
    useState<EventRegistration[]>(initialRegistrations);
  const [editing, setEditing] = useState<Partial<CradrEvent> | null>(null);
  const [importantDatesText, setImportantDatesText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CradrEvent | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/events');
    if (res.ok) {
      const data = (await res.json()) as {
        events: CradrEvent[];
        registrations: EventRegistration[];
      };
      setEvents(data.events);
      setRegistrations(data.registrations);
    }
  }

  function startEdit(ev?: CradrEvent) {
    setError(null);
    setFeedback(null);
    if (ev) {
      setEditing(ev);
      setImportantDatesText(
        ev.important_dates
          .map((d) => `${d.label} | ${d.date}${d.note ? ` | ${d.note}` : ''}`)
          .join('\n')
      );
    } else {
      setEditing({
        title: '',
        slug: '',
        event_type: 'competition',
        short_description: '',
        full_description: '',
        rules_regulations: '',
        important_dates: [],
        registration_details: '',
        registration_link: '',
        registration_open: true,
        proposition_details: '',
        prop_drafter: '',
        glimpses: [],
        results_archive: [],
        event_date_label: 'TBA',
        event_year: new Date().getFullYear(),
        location: 'NUSRL Campus, Ranchi',
        status: 'upcoming',
        publish_status: 'published',
        is_featured: false,
        poster_url: '/images/placeholders/event-default.svg',
      });
      setImportantDatesText('');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    setFeedback(null);

    const parsedDates = importantDatesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label = '', date = '', note = ''] = line.split('|').map((s) => s.trim());
        return { label, date: date || 'TBA', note };
      });

    try {
      const payload = {
        ...editing,
        slug: editing.slug?.trim() || slugify(editing.title || ''),
        important_dates: parsedDates,
      };
      const res = await fetch('/api/admin/events', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save event.');
        return;
      }
      await refresh();
      setEditing(null);
      setFeedback('Event saved successfully.');
    } catch {
      setError('Network error saving event.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/events?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await refresh();
        setFeedback('Event deleted.');
      }
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#102C46]">
            Manage Events &amp; Competitions
          </h1>
          <p className="text-sm text-[#718096]">
            Publish event announcements, upload posters, manage registration links, and view participants.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => startEdit()}
            className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e6594] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Event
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
          className="rounded-xl border border-[#147DB5]/40 bg-white p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#F5F7FA] pb-3">
            <h2 className="font-serif text-xl font-bold text-[#102C46]">
              {editing.id ? 'Edit Event' : 'Create Event'}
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
                Event Title *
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
                Slug *
              </label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Event Type
              </label>
              <select
                value={editing.event_type || 'competition'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    event_type: e.target.value as CradrEvent['event_type'],
                  })
                }
                className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
              >
                <option value="competition">Competition</option>
                <option value="conference">Conference</option>
                <option value="seminar">Seminar</option>
                <option value="workshop">Workshop</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Lifecycle Status
              </label>
              <select
                value={editing.status || 'upcoming'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as CradrEvent['status'],
                  })
                }
                className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Display Date Label *
              </label>
              <input
                type="text"
                required
                value={editing.event_date_label || ''}
                onChange={(e) =>
                  setEditing({ ...editing, event_date_label: e.target.value })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Year *
                </label>
                <input
                  type="number"
                  required
                  value={editing.event_year || 2026}
                  onChange={(e) =>
                    setEditing({ ...editing, event_year: Number(e.target.value) })
                  }
                  className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={editing.location || ''}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Short Description *
            </label>
            <textarea
              rows={2}
              required
              value={editing.short_description || ''}
              onChange={(e) =>
                setEditing({ ...editing, short_description: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Full Competition / Event Details (Markdown) *
            </label>
            <textarea
              rows={5}
              required
              value={editing.full_description || ''}
              onChange={(e) =>
                setEditing({ ...editing, full_description: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Rules &amp; Regulations (Markdown)
              </label>
              <textarea
                rows={4}
                value={editing.rules_regulations || ''}
                onChange={(e) =>
                  setEditing({ ...editing, rules_regulations: e.target.value })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Important Dates (One per line: Label | Date | Note)
              </label>
              <textarea
                rows={4}
                value={importantDatesText}
                onChange={(e) => setImportantDatesText(e.target.value)}
                placeholder="Registration Deadline | 15 March 2026 | Provisional slots"
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Proposition Details (Optional)
              </label>
              <textarea
                rows={2}
                value={editing.proposition_details || ''}
                onChange={(e) =>
                  setEditing({ ...editing, proposition_details: e.target.value })
                }
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Proposition Drafter (Optional)
              </label>
              <input
                type="text"
                value={editing.prop_drafter || ''}
                onChange={(e) => setEditing({ ...editing, prop_drafter: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FileUploadField
              label="Event Poster Image"
              kind="media"
              accept="image/*,.svg"
              value={editing.poster_url || ''}
              onChange={(url) => setEditing({ ...editing, poster_url: url })}
            />
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                External Registration URL (Optional)
              </label>
              <input
                type="url"
                value={editing.registration_link || ''}
                onChange={(e) =>
                  setEditing({ ...editing, registration_link: e.target.value })
                }
                placeholder="https://forms.gle/..."
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F7FA] pt-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.registration_open)}
                  onChange={(e) =>
                    setEditing({ ...editing, registration_open: e.target.checked })
                  }
                />
                <span>Registration Open</span>
              </label>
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
              {saving ? 'Saving...' : 'Save Event'}
            </button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </form>
      )}

      {/* Events List */}
      <div className="overflow-x-auto rounded-lg border border-[#dce4ec] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] text-xs uppercase text-[#718096]">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Publish</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F7FA]">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-[#F5F7FA]/50">
                <td className="px-4 py-3 font-medium text-[#102C46]">{ev.title}</td>
                <td className="px-4 py-3 text-xs capitalize text-[#718096]">
                  {ev.event_type}
                </td>
                <td className="px-4 py-3 text-xs text-[#263442]">{ev.event_date_label}</td>
                <td className="px-4 py-3 text-xs capitalize">{ev.status}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      ev.publish_status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {ev.publish_status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {canEdit && (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        aria-label={`Edit ${ev.title}`}
                        className="rounded p-1.5 text-[#147DB5] hover:bg-[#EAF4FA] cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(ev)}
                        aria-label={`Delete ${ev.title}`}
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

      {/* Registrations Table */}
      <div className="rounded-lg border border-[#dce4ec] bg-white p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#102C46] flex items-center gap-2">
          <Users className="h-5 w-5 text-[#147DB5]" />
          Event Registrations ({registrations.length})
        </h2>
        {registrations.length === 0 ? (
          <p className="text-sm text-[#718096]">No event registrations submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F5F7FA] text-xs uppercase text-[#718096]">
                <tr>
                  <th className="px-3 py-2">Event</th>
                  <th className="px-3 py-2">Participant</th>
                  <th className="px-3 py-2">Institution</th>
                  <th className="px-3 py-2">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F7FA]">
                {registrations.map((reg) => (
                  <tr key={reg.id}>
                    <td className="px-3 py-2.5 font-medium text-[#102C46]">
                      {reg.event_title || reg.event_id}
                    </td>
                    <td className="px-3 py-2.5">{reg.participant_name}</td>
                    <td className="px-3 py-2.5 text-[#718096]">{reg.institution}</td>
                    <td className="px-3 py-2.5">
                      {reg.email} · {reg.phone}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
