'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import type {
  AlumniMember,
  EditorialBoardMember,
  TeamMember,
} from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { FileUploadField } from './FileUploadField';

type Kind = 'team' | 'editorial' | 'alumni';

export function PeopleManager({
  initialTeam,
  initialEditorial,
  initialAlumni,
  canEdit,
}: {
  initialTeam: TeamMember[];
  initialEditorial: EditorialBoardMember[];
  initialAlumni: AlumniMember[];
  canEdit: boolean;
}) {
  const [tab, setTab] = useState<Kind>('team');
  const [team, setTeam] = useState(initialTeam);
  const [editorial, setEditorial] = useState(initialEditorial);
  const [alumni, setAlumni] = useState(initialAlumni);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/people');
    if (res.ok) {
      const data = (await res.json()) as {
        team: TeamMember[];
        editorial: EditorialBoardMember[];
        alumni: AlumniMember[];
      };
      setTeam(data.team);
      setEditorial(data.editorial);
      setAlumni(data.alumni);
    }
  }

  function startNew() {
    setError(null);
    setFeedback(null);
    setEditing({
      name: '',
      designation: '',
      bio: '',
      photo_url: '/images/placeholders/avatar-default.svg',
      sort_order: 1,
      is_active: true,
      role_group: 'student_executive',
      email: '',
      linkedin_url: '',
      board_role: '',
      affiliation: 'NUSRL, Ranchi',
      batch_year: '',
      former_role: '',
      current_position: '',
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/people', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editing,
          kind: tab,
          designation:
            tab === 'alumni'
              ? String(editing.former_role || editing.designation || 'Alumnus')
              : String(editing.designation || ''),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save profile.');
        return;
      }
      await refresh();
      setEditing(null);
      setFeedback('Profile saved successfully.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/people?kind=${tab}&id=${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        await refresh();
        setFeedback('Profile deleted.');
      }
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  }

  const currentList =
    tab === 'team' ? team : tab === 'editorial' ? editorial : alumni;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#102C46]">
            Manage Team, Editorial Board &amp; Alumni
          </h1>
          <p className="text-sm text-[#718096]">
            Update member profiles, designations, photographs, and biographies displayed on About Us.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e6594] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Profile
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#dce4ec] pb-3">
        {(
          [
            { key: 'team', label: `Team CRADR (${team.length})` },
            { key: 'editorial', label: `Editorial Board (${editorial.length})` },
            { key: 'alumni', label: `Alumni (${alumni.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setEditing(null);
            }}
            className={`rounded-md px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === t.key
                ? 'bg-[#102C46] text-white'
                : 'border border-[#dce4ec] bg-white text-[#263442]'
            }`}
          >
            {t.label}
          </button>
        ))}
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
              {editing.id ? 'Edit Profile' : 'Add Profile'} ({tab})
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
                Full Name *
              </label>
              <input
                type="text"
                required
                value={String(editing.name || '')}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
              />
            </div>

            {tab !== 'alumni' ? (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Designation *
                </label>
                <input
                  type="text"
                  required
                  value={String(editing.designation || '')}
                  onChange={(e) =>
                    setEditing({ ...editing, designation: e.target.value })
                  }
                  className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Batch Year *
                </label>
                <input
                  type="text"
                  required
                  value={String(editing.batch_year || '')}
                  onChange={(e) =>
                    setEditing({ ...editing, batch_year: e.target.value })
                  }
                  placeholder="Class of 2024"
                  className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                />
              </div>
            )}

            {tab === 'team' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Group
                </label>
                <select
                  value={String(editing.role_group || 'member')}
                  onChange={(e) =>
                    setEditing({ ...editing, role_group: e.target.value })
                  }
                  className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
                >
                  <option value="faculty">Faculty Leadership</option>
                  <option value="student_executive">Student Executive</option>
                  <option value="member">Centre Member / Researcher</option>
                </select>
              </div>
            )}

            {tab === 'editorial' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                  Board Desk / Role
                </label>
                <input
                  type="text"
                  value={String(editing.board_role || '')}
                  onChange={(e) =>
                    setEditing({ ...editing, board_role: e.target.value })
                  }
                  className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                />
              </div>
            )}

            {tab === 'alumni' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                    Former CRADR Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={String(editing.former_role || '')}
                    onChange={(e) =>
                      setEditing({ ...editing, former_role: e.target.value })
                    }
                    className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                    Current Position
                  </label>
                  <input
                    type="text"
                    value={String(editing.current_position || '')}
                    onChange={(e) =>
                      setEditing({ ...editing, current_position: e.target.value })
                    }
                    className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <FileUploadField
              label="Profile Photograph"
              kind="media"
              accept="image/*,.svg"
              value={String(editing.photo_url || '')}
              onChange={(url) => setEditing({ ...editing, photo_url: url })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Biography *
            </label>
            <textarea
              rows={3}
              required
              value={String(editing.bio || '')}
              onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_active)}
                onChange={(e) =>
                  setEditing({ ...editing, is_active: e.target.checked })
                }
              />
              <span>Visible on Public Page</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#102C46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {currentList.map((item) => {
          const subtitle =
            'designation' in item
              ? item.designation
              : `${item.former_role} (${item.batch_year})`;
          return (
            <div
              key={item.id}
              className="rounded-lg border border-[#dce4ec] bg-white p-5 flex items-start justify-between gap-4"
            >
              <div>
                <h3 className="font-serif text-lg font-bold text-[#102C46]">
                  {item.name}
                </h3>
                <p className="text-xs font-semibold text-[#147DB5] mt-0.5">{subtitle}</p>
                <p className="text-sm text-[#718096] mt-2 line-clamp-2">{item.bio}</p>
              </div>
              {canEdit && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(item as unknown as Record<string, unknown>)}
                    className="rounded p-1.5 text-[#147DB5] hover:bg-[#EAF4FA] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: item.id, name: item.name })}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Profile"
        message={`Remove "${deleteTarget?.name}" from directory?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
