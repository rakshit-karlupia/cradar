'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Star, CheckCircle2, UserPlus } from 'lucide-react';
import type { Author, BlogCategory, BlogPost } from '@/types/database';
import { ConfirmDialog } from './ConfirmDialog';
import { FileUploadField } from './FileUploadField';
import { slugify } from '@/lib/utils';

export function BlogsManager({
  initialPosts,
  categories,
  initialAuthors,
  canEdit,
}: {
  initialPosts: BlogPost[];
  categories: BlogCategory[];
  initialAuthors: Author[];
  canEdit: boolean;
}) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [authors, setAuthors] = useState<Author[]>(initialAuthors);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick author creation modal state
  const [newAuthorOpen, setNewAuthorOpen] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorDesig, setNewAuthorDesig] = useState('');
  const [newAuthorBio, setNewAuthorBio] = useState('');

  async function refresh() {
    const res = await fetch('/api/admin/blogs');
    if (res.ok) {
      const data = (await res.json()) as { posts: BlogPost[]; authors: Author[] };
      setPosts(data.posts);
      setAuthors(data.authors);
    }
  }

  function startNew() {
    setError(null);
    setFeedback(null);
    setEditing({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      category_id: categories[0]?.id || '',
      author_id: authors[0]?.id || '',
      featured_image_url: '/images/placeholders/blog-default.svg',
      reading_time_minutes: 5,
      status: 'draft',
      is_featured: false,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        ...editing,
        slug: editing.slug?.trim() || slugify(editing.title || ''),
      };
      const res = await fetch('/api/admin/blogs', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save article.');
        return;
      }
      await refresh();
      setEditing(null);
      setFeedback('Article saved successfully.');
    } catch {
      setError('Network error saving article.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateAuthor(e: React.FormEvent) {
    e.preventDefault();
    if (!newAuthorName.trim()) return;
    const res = await fetch('/api/admin/blogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_author',
        name: newAuthorName,
        designation: newAuthorDesig,
        bio: newAuthorBio,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { author: Author };
      setAuthors((prev) => [...prev, data.author]);
      if (editing) {
        setEditing({ ...editing, author_id: data.author.id });
      }
      setNewAuthorName('');
      setNewAuthorDesig('');
      setNewAuthorBio('');
      setNewAuthorOpen(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/blogs?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await refresh();
        setFeedback('Article deleted.');
      }
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  }

  const filtered = posts.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        (p.author_name || '').toLowerCase().includes(q) ||
        (p.category_name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#102C46]">
            Manage Blogs &amp; Articles
          </h1>
          <p className="text-sm text-[#718096]">
            Create, edit, feature, publish, or archive articles for The CRADR Blog.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e6594] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Article
          </button>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      {/* Editor Modal / Panel */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[#147DB5]/40 bg-white p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#F5F7FA] pb-3">
            <h2 className="font-serif text-xl font-bold text-[#102C46]">
              {editing.id ? 'Edit Article' : 'Create New Article'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-[#718096] hover:text-[#102C46] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Article Title *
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
                URL Slug *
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
                Category *
              </label>
              <select
                value={editing.category_id || ''}
                onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase text-[#102C46]">
                  Author *
                </label>
                <button
                  type="button"
                  onClick={() => setNewAuthorOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#147DB5] hover:underline cursor-pointer"
                >
                  <UserPlus className="h-3 w-3" /> Add Author
                </button>
              </div>
              <select
                value={editing.author_id || ''}
                onChange={(e) => setEditing({ ...editing, author_id: e.target.value })}
                className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {newAuthorOpen && (
            <div className="rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-4 space-y-3">
              <p className="text-xs font-bold text-[#102C46]">Quick Add Author</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Author Full Name"
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  className="rounded border border-[#dce4ec] bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Designation / Affiliation"
                  value={newAuthorDesig}
                  onChange={(e) => setNewAuthorDesig(e.target.value)}
                  className="rounded border border-[#dce4ec] bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Short author bio"
                value={newAuthorBio}
                onChange={(e) => setNewAuthorBio(e.target.value)}
                className="w-full rounded border border-[#dce4ec] bg-white px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleCreateAuthor}
                className="rounded bg-[#102C46] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                Save Author
              </button>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Short Excerpt *
            </label>
            <textarea
              rows={2}
              required
              value={editing.excerpt || ''}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
              Full Content (Markdown supported: ## Headings, **bold**, lists, &gt; quotes) *
            </label>
            <textarea
              rows={9}
              required
              value={editing.content || ''}
              onChange={(e) => setEditing({ ...editing, content: e.target.value })}
              className="w-full rounded-md border border-[#dce4ec] px-3 py-2 text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 items-end">
            <div className="md:col-span-2">
              <FileUploadField
                label="Featured Image"
                kind="media"
                accept="image/*,.svg"
                value={editing.featured_image_url || ''}
                onChange={(url) => setEditing({ ...editing, featured_image_url: url })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#102C46] mb-1">
                Status
              </label>
              <select
                value={editing.status || 'draft'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as 'draft' | 'published' })
                }
                className="w-full rounded-md border border-[#dce4ec] bg-white px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#F5F7FA]">
            <label className="inline-flex items-center gap-2 text-sm text-[#102C46] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_featured)}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              <span>Feature on Homepage</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#102C46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Article'}
            </button>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter blogs by title, author, or category..."
            className="w-full rounded-md border border-[#dce4ec] bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#102C46] text-white'
                  : 'border border-[#dce4ec] bg-white text-[#263442]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-[#dce4ec] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] text-xs uppercase text-[#718096]">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F7FA]">
            {filtered.map((post) => (
              <tr key={post.id} className="hover:bg-[#F5F7FA]/50">
                <td className="px-4 py-3 font-medium text-[#102C46]">
                  <div className="flex items-center gap-2">
                    {post.is_featured && (
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                    )}
                    <span className="line-clamp-1">{post.title}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-[#718096]">{post.category_name}</td>
                <td className="px-4 py-3 text-xs text-[#263442]">{post.author_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      post.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {post.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {canEdit && (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(post)}
                        aria-label={`Edit ${post.title}`}
                        className="rounded p-1.5 text-[#147DB5] hover:bg-[#EAF4FA] cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        aria-label={`Delete ${post.title}`}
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
        title="Delete Blog Article"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
