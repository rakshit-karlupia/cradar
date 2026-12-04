'use client';

import { useState } from 'react';
import { CheckCircle2, AlertCircle, Save } from 'lucide-react';
import type { SiteSettings } from '@/types/database';

export function SettingsManager({
  initialSettings,
  canEdit,
}: {
  initialSettings: SiteSettings;
  canEdit: boolean;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not update settings.');
        return;
      }
      if (data.settings) setSettings(data.settings);
      setFeedback('Institutional settings updated.');
    } catch {
      setError('Network error saving settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#102C46]">
          Site &amp; Homepage Settings
        </h1>
        <p className="text-sm text-[#718096]">
          Manage homepage hero messaging, About CRADR summary, vision &amp; mission, and institutional contact details.
        </p>
      </div>

      {!canEdit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Super Admin role is required to modify global institutional settings.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[#dce4ec] bg-white p-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Centre Name
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={settings.centre_name}
              onChange={(e) => setSettings({ ...settings, centre_name: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Institution Name
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={settings.institution_name}
              onChange={(e) =>
                setSettings({ ...settings, institution_name: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
            Homepage Hero Headline
          </label>
          <input
            type="text"
            disabled={!canEdit}
            value={settings.hero_headline}
            onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
            className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
            Homepage Hero Description
          </label>
          <textarea
            rows={3}
            disabled={!canEdit}
            value={settings.hero_description}
            onChange={(e) =>
              setSettings({ ...settings, hero_description: e.target.value })
            }
            className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
            About CRADR Summary (Homepage &amp; Footer)
          </label>
          <textarea
            rows={3}
            disabled={!canEdit}
            value={settings.about_summary}
            onChange={(e) => setSettings({ ...settings, about_summary: e.target.value })}
            className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Vision Statement
            </label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={settings.vision_text}
              onChange={(e) => setSettings({ ...settings, vision_text: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Mission Statement
            </label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={settings.mission_text}
              onChange={(e) => setSettings({ ...settings, mission_text: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Official Email
            </label>
            <input
              type="email"
              disabled={!canEdit}
              value={settings.official_email}
              onChange={(e) =>
                setSettings({ ...settings, official_email: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              University Phone
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={settings.university_phone}
              onChange={(e) =>
                setSettings({ ...settings, university_phone: e.target.value })
              }
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              University Website
            </label>
            <input
              type="url"
              disabled={!canEdit}
              value={settings.website_url}
              onChange={(e) => setSettings({ ...settings, website_url: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
            Institutional Address
          </label>
          <input
            type="text"
            disabled={!canEdit}
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
          />
        </div>

        {canEdit && (
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-[#102C46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        )}

        {feedback && (
          <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> {feedback}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}
      </form>
    </div>
  );
}
