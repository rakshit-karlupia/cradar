import crypto from 'node:crypto';
import type {
  AdminUser,
  AlumniMember,
  ArchiveEntry,
  Author,
  BlogCategory,
  BlogPost,
  BlogSubmission,
  ContactEnquiry,
  CradrEvent,
  EditorialBoardMember,
  EnquiryStatus,
  EventRegistration,
  JudgementDigest,
  MediaUpload,
  Newsletter,
  NewsletterSubscriber,
  SiteSettings,
  SubmissionStatus,
  TeamMember,
} from '@/types/database';
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { mutateLocalDb, readLocalDb } from './local-store';
import { INITIAL_SEED_DATA } from './seed-data';
import { estimateReadingTime, slugify } from '@/lib/utils';

function enrichBlogPosts(
  posts: BlogPost[],
  categories: BlogCategory[],
  authors: Author[]
): BlogPost[] {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const authMap = new Map(authors.map((a) => [a.id, a]));
  return posts.map((post) => {
    const cat = catMap.get(post.category_id);
    const auth = authMap.get(post.author_id);
    return {
      ...post,
      category_name: cat?.name ?? 'ADR Research',
      category_slug: cat?.slug ?? 'arbitration',
      author_name: auth?.name ?? 'CRADR Editorial Contributor',
      author_designation: auth?.designation ?? '',
      author_bio: auth?.bio ?? '',
      author_avatar_url: auth?.avatar_url ?? '/images/placeholders/avatar-default.svg',
    };
  });
}

async function getSupabaseReader() {
  if (isSupabaseAdminConfigured()) {
    return createSupabaseAdminClient();
  }
  if (isSupabasePublicConfigured()) {
    return await createSupabaseServerClient();
  }
  return null;
}

function getSupabaseWriter() {
  if (isSupabaseAdminConfigured()) {
    return createSupabaseAdminClient();
  }
  return null;
}

// ============================================================================
// PUBLIC READ QUERIES
// ============================================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb.from('site_settings').select('*').eq('id', 'default').maybeSingle();
    if (data) return data as SiteSettings;
    return INITIAL_SEED_DATA.site_settings;
  }
  const db = await readLocalDb();
  return db.site_settings;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb.from('blog_categories').select('*').order('sort_order', { ascending: true });
    return (data as BlogCategory[] | null) ?? INITIAL_SEED_DATA.blog_categories;
  }
  const db = await readLocalDb();
  return [...db.blog_categories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getAuthors(): Promise<Author[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb.from('authors').select('*').order('name', { ascending: true });
    return (data as Author[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.authors;
}

export async function getBlogPosts(options?: {
  includeDrafts?: boolean;
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
}): Promise<BlogPost[]> {
  const sb = await getSupabaseReader();
  let posts: BlogPost[];
  let categories: BlogCategory[];
  let authors: Author[];

  if (sb) {
    const [postsRes, catsRes, authRes] = await Promise.all([
      sb.from('blog_posts').select('*').order('published_at', { ascending: false }),
      sb.from('blog_categories').select('*').order('sort_order', { ascending: true }),
      sb.from('authors').select('*'),
    ]);
    posts = (postsRes.data as BlogPost[] | null) ?? [];
    categories = (catsRes.data as BlogCategory[] | null) ?? [];
    authors = (authRes.data as Author[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    posts = [...db.blog_posts].sort(
      (a, b) => Date.parse(b.published_at) - Date.parse(a.published_at)
    );
    categories = db.blog_categories;
    authors = db.authors;
  }

  let enriched = enrichBlogPosts(posts, categories, authors);

  if (!options?.includeDrafts) {
    enriched = enriched.filter((p) => p.status === 'published');
  }
  if (options?.categorySlug && options.categorySlug !== 'all') {
    enriched = enriched.filter((p) => p.category_slug === options.categorySlug);
  }
  if (options?.featuredOnly) {
    enriched = enriched.filter((p) => p.is_featured);
  }
  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    enriched = enriched.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        (p.author_name ?? '').toLowerCase().includes(q) ||
        (p.category_name ?? '').toLowerCase().includes(q)
    );
  }

  return enriched;
}

export async function getBlogPostBySlug(
  slug: string,
  includeDrafts = false
): Promise<BlogPost | null> {
  const posts = await getBlogPosts({ includeDrafts });
  return posts.find((p) => p.slug === slug) ?? null;
}

export async function getEvents(options?: {
  includeDrafts?: boolean;
  type?: string;
  status?: string;
  featuredOnly?: boolean;
  search?: string;
}): Promise<CradrEvent[]> {
  const sb = await getSupabaseReader();
  let events: CradrEvent[];

  if (sb) {
    const { data } = await sb
      .from('events')
      .select('*')
      .order('event_year', { ascending: false })
      .order('created_at', { ascending: false });
    events = (data as CradrEvent[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    events = [...db.events].sort((a, b) => b.event_year - a.event_year);
  }

  if (!options?.includeDrafts) {
    events = events.filter((e) => e.publish_status === 'published');
  }
  if (options?.type && options.type !== 'all') {
    events = events.filter((e) => e.event_type === options.type);
  }
  if (options?.status && options.status !== 'all') {
    events = events.filter((e) => e.status === options.status);
  }
  if (options?.featuredOnly) {
    events = events.filter((e) => e.is_featured);
  }
  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    events = events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.short_description.toLowerCase().includes(q) ||
        e.full_description.toLowerCase().includes(q)
    );
  }
  return events;
}

export async function getEventBySlug(
  slug: string,
  includeDrafts = false
): Promise<CradrEvent | null> {
  const events = await getEvents({ includeDrafts });
  return events.find((e) => e.slug === slug) ?? null;
}

export async function getNewsletters(includeDrafts = false): Promise<Newsletter[]> {
  const sb = await getSupabaseReader();
  let items: Newsletter[];
  if (sb) {
    const { data } = await sb
      .from('newsletters')
      .select('*')
      .order('is_latest', { ascending: false })
      .order('publication_year', { ascending: false });
    items = (data as Newsletter[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    items = [...db.newsletters].sort((a, b) => {
      if (a.is_latest !== b.is_latest) return a.is_latest ? -1 : 1;
      return b.publication_year - a.publication_year;
    });
  }
  return includeDrafts ? items : items.filter((n) => n.publish_status === 'published');
}

export async function getJudgementDigests(options?: {
  includeDrafts?: boolean;
  subject?: string;
  year?: number;
  search?: string;
  featuredOnly?: boolean;
}): Promise<JudgementDigest[]> {
  const sb = await getSupabaseReader();
  let items: JudgementDigest[];
  if (sb) {
    const { data } = await sb
      .from('judgement_digests')
      .select('*')
      .order('year', { ascending: false })
      .order('created_at', { ascending: false });
    items = (data as JudgementDigest[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    items = [...db.judgement_digests].sort((a, b) => b.year - a.year);
  }

  if (!options?.includeDrafts) {
    items = items.filter((d) => d.publish_status === 'published');
  }
  if (options?.subject && options.subject !== 'all') {
    items = items.filter((d) =>
      d.legal_subject.toLowerCase().includes(options.subject!.toLowerCase())
    );
  }
  if (options?.year) {
    items = items.filter((d) => d.year === options.year);
  }
  if (options?.featuredOnly) {
    items = items.filter((d) => d.is_featured);
  }
  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    items = items.filter(
      (d) =>
        d.case_title.toLowerCase().includes(q) ||
        d.court.toLowerCase().includes(q) ||
        d.case_citation.toLowerCase().includes(q) ||
        d.legal_subject.toLowerCase().includes(q) ||
        d.case_summary.toLowerCase().includes(q) ||
        d.legal_analysis.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getJudgementDigestBySlug(
  slug: string,
  includeDrafts = false
): Promise<JudgementDigest | null> {
  const items = await getJudgementDigests({ includeDrafts });
  return items.find((d) => d.slug === slug) ?? null;
}

export async function getArchives(options?: {
  includeDrafts?: boolean;
  category?: string;
  year?: number;
  search?: string;
}): Promise<ArchiveEntry[]> {
  const sb = await getSupabaseReader();
  let items: ArchiveEntry[];
  if (sb) {
    const { data } = await sb
      .from('archives')
      .select('*')
      .order('year', { ascending: false })
      .order('created_at', { ascending: false });
    items = (data as ArchiveEntry[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    items = [...db.archives].sort((a, b) => b.year - a.year);
  }

  if (!options?.includeDrafts) {
    items = items.filter((a) => a.publish_status === 'published');
  }
  if (options?.category && options.category !== 'all') {
    items = items.filter((a) => a.archive_category === options.category);
  }
  if (options?.year) {
    items = items.filter((a) => a.year === options.year);
  }
  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.details.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getTeamMembers(includeInactive = false): Promise<TeamMember[]> {
  const sb = await getSupabaseReader();
  let items: TeamMember[];
  if (sb) {
    const { data } = await sb.from('team_members').select('*').order('sort_order', { ascending: true });
    items = (data as TeamMember[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    items = [...db.team_members].sort((a, b) => a.sort_order - b.sort_order);
  }
  return includeInactive ? items : items.filter((m) => m.is_active);
}

export async function getEditorialBoard(includeInactive = false): Promise<EditorialBoardMember[]> {
  const sb = await getSupabaseReader();
  let items: EditorialBoardMember[];
  if (sb) {
    const { data } = await sb.from('editorial_board').select('*').order('sort_order', { ascending: true });
    items = (data as EditorialBoardMember[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    items = [...db.editorial_board].sort((a, b) => a.sort_order - b.sort_order);
  }
  return includeInactive ? items : items.filter((m) => m.is_active);
}

export async function getAlumni(includeInactive = false): Promise<AlumniMember[]> {
  const sb = await getSupabaseReader();
  let items: AlumniMember[];
  if (sb) {
    const { data } = await sb.from('alumni').select('*').order('sort_order', { ascending: true });
    items = (data as AlumniMember[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    items = [...db.alumni].sort((a, b) => a.sort_order - b.sort_order);
  }
  return includeInactive ? items : items.filter((m) => m.is_active);
}

export async function searchAllContent(query: string) {
  const q = query.trim();
  if (!q) {
    return { blogs: [], events: [], digests: [], newsletters: [], archives: [] };
  }
  const lower = q.toLowerCase();
  const [blogs, events, digests, allNewsletters, archives] = await Promise.all([
    getBlogPosts({ search: q }),
    getEvents({ search: q }),
    getJudgementDigests({ search: q }),
    getNewsletters(false),
    getArchives({ search: q }),
  ]);

  const newsletters = allNewsletters.filter(
    (n) =>
      n.title.toLowerCase().includes(lower) ||
      n.summary.toLowerCase().includes(lower) ||
      n.volume_issue.toLowerCase().includes(lower)
  );

  return { blogs, events, digests, newsletters, archives };
}

// ============================================================================
// PUBLIC WRITES (Submissions, Enquiries, Subscribers, Event Registrations)
// ============================================================================

export async function createBlogSubmission(input: {
  full_name: string;
  email: string;
  institution: string;
  article_title: string;
  category_slug: string;
  abstract: string;
  document_url: string;
  document_name: string;
  declaration_accepted: boolean;
}): Promise<BlogSubmission> {
  const now = new Date().toISOString();
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('blog_submissions')
      .insert({ ...input, status: 'submitted', reviewer_notes: '' })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BlogSubmission;
  }

  return mutateLocalDb((db) => {
    const created: BlogSubmission = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      status: 'submitted',
      reviewer_notes: '',
      submitted_at: now,
      updated_at: now,
    };
    db.blog_submissions.unshift(created);
    return created;
  });
}

export async function createContactEnquiry(input: {
  full_name: string;
  email: string;
  subject: string;
  organization: string;
  message: string;
}): Promise<ContactEnquiry> {
  const now = new Date().toISOString();
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('contact_enquiries')
      .insert({ ...input, status: 'new' })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ContactEnquiry;
  }

  return mutateLocalDb((db) => {
    const created: ContactEnquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      status: 'new',
      created_at: now,
    };
    db.contact_enquiries.unshift(created);
    return created;
  });
}

export async function subscribeNewsletter(input: {
  email: string;
  name?: string;
}): Promise<{ subscriber: NewsletterSubscriber; alreadySubscribed: boolean }> {
  const cleanEmail = input.email.trim().toLowerCase();
  const sb = getSupabaseWriter();
  if (sb) {
    const { data: existing } = await sb
      .from('newsletter_subscribers')
      .select('*')
      .ilike('email', cleanEmail)
      .maybeSingle();

    if (existing && (existing as NewsletterSubscriber).status === 'active') {
      return { subscriber: existing as NewsletterSubscriber, alreadySubscribed: true };
    }

    const { data, error } = await sb
      .from('newsletter_subscribers')
      .upsert(
        { email: cleanEmail, name: input.name || '', status: 'active' },
        { onConflict: 'email' }
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { subscriber: data as NewsletterSubscriber, alreadySubscribed: false };
  }

  return mutateLocalDb((db) => {
    const existing = db.newsletter_subscribers.find(
      (s) => s.email.toLowerCase() === cleanEmail
    );
    if (existing) {
      if (existing.status === 'active') {
        return { subscriber: existing, alreadySubscribed: true };
      }
      existing.status = 'active';
      existing.name = input.name || existing.name;
      return { subscriber: existing, alreadySubscribed: false };
    }

    const created: NewsletterSubscriber = {
      id: `nls-${crypto.randomUUID().slice(0, 8)}`,
      email: cleanEmail,
      name: input.name || '',
      status: 'active',
      subscribed_at: new Date().toISOString(),
    };
    db.newsletter_subscribers.unshift(created);
    return { subscriber: created, alreadySubscribed: false };
  });
}

export async function createEventRegistration(input: {
  event_id: string;
  participant_name: string;
  email: string;
  institution: string;
  phone: string;
  team_members: string;
  notes: string;
}): Promise<EventRegistration> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('event_registrations')
      .insert({ ...input, status: 'registered' })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as EventRegistration;
  }

  return mutateLocalDb((db) => {
    const evt = db.events.find((e) => e.id === input.event_id);
    const created: EventRegistration = {
      id: `reg-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      event_title: evt?.title ?? '',
      status: 'registered',
      created_at: new Date().toISOString(),
    };
    db.event_registrations.unshift(created);
    return created;
  });
}

// ============================================================================
// ADMIN QUERIES & MUTATIONS
// ============================================================================

export async function getAdminOverview() {
  const [
    posts,
    events,
    newsletters,
    digests,
    submissions,
    enquiries,
    subscribers,
    registrations,
  ] = await Promise.all([
    getBlogPosts({ includeDrafts: true }),
    getEvents({ includeDrafts: true }),
    getNewsletters(true),
    getJudgementDigests({ includeDrafts: true }),
    getBlogSubmissions(),
    getContactEnquiries(),
    getNewsletterSubscribers(),
    getEventRegistrations(),
  ]);

  return {
    counts: {
      publishedPosts: posts.filter((p) => p.status === 'published').length,
      draftPosts: posts.filter((p) => p.status === 'draft').length,
      events: events.length,
      newsletters: newsletters.length,
      digests: digests.length,
      pendingSubmissions: submissions.filter((s) =>
        ['submitted', 'under_review', 'revisions_required'].includes(s.status)
      ).length,
      newEnquiries: enquiries.filter((e) => e.status === 'new').length,
      activeSubscribers: subscribers.filter((s) => s.status === 'active').length,
      eventRegistrations: registrations.length,
    },
    recentSubmissions: submissions.slice(0, 5),
    recentEnquiries: enquiries.slice(0, 5),
  };
}

export async function getBlogSubmissions(): Promise<BlogSubmission[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb
      .from('blog_submissions')
      .select('*')
      .order('submitted_at', { ascending: false });
    return (data as BlogSubmission[] | null) ?? [];
  }
  const db = await readLocalDb();
  return [...db.blog_submissions].sort(
    (a, b) => Date.parse(b.submitted_at) - Date.parse(a.submitted_at)
  );
}

export async function getContactEnquiries(): Promise<ContactEnquiry[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb
      .from('contact_enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    return (data as ContactEnquiry[] | null) ?? [];
  }
  const db = await readLocalDb();
  return [...db.contact_enquiries].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  );
}

export async function getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb
      .from('newsletter_subscribers')
      .select('*')
      .order('subscribed_at', { ascending: false });
    return (data as NewsletterSubscriber[] | null) ?? [];
  }
  const db = await readLocalDb();
  return [...db.newsletter_subscribers].sort(
    (a, b) => Date.parse(b.subscribed_at) - Date.parse(a.subscribed_at)
  );
}

export async function getEventRegistrations(): Promise<EventRegistration[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const [regs, evts] = await Promise.all([
      sb.from('event_registrations').select('*').order('created_at', { ascending: false }),
      sb.from('events').select('id, title'),
    ]);
    const evtMap = new Map(((evts.data as Array<{ id: string; title: string }>) ?? []).map((e) => [e.id, e.title]));
    return ((regs.data as EventRegistration[] | null) ?? []).map((r) => ({
      ...r,
      event_title: evtMap.get(r.event_id) ?? '',
    }));
  }
  const db = await readLocalDb();
  const evtMap = new Map(db.events.map((e) => [e.id, e.title]));
  return [...db.event_registrations]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .map((r) => ({ ...r, event_title: r.event_title || evtMap.get(r.event_id) || '' }));
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const sb = await getSupabaseReader();
  if (sb) {
    const { data } = await sb.from('admin_users').select('*').order('created_at', { ascending: true });
    return (data as AdminUser[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.admin_users;
}

export async function recordMediaUpload(
  upload: Omit<MediaUpload, 'id' | 'created_at'>
): Promise<MediaUpload> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb.from('media_uploads').insert(upload).select().single();
    if (error) throw new Error(error.message);
    return data as MediaUpload;
  }
  return mutateLocalDb((db) => {
    const created: MediaUpload = {
      id: `med-${crypto.randomUUID().slice(0, 8)}`,
      ...upload,
      created_at: new Date().toISOString(),
    };
    db.media_uploads.unshift(created);
    return created;
  });
}

export async function upsertBlogPost(
  input: Omit<
    BlogPost,
    | 'id'
    | 'created_at'
    | 'updated_at'
    | 'published_at'
    | 'category_name'
    | 'category_slug'
    | 'author_name'
    | 'author_designation'
    | 'author_bio'
    | 'author_avatar_url'
  > & { id?: string; published_at?: string }
): Promise<BlogPost> {
  const cleanSlug = slugify(input.slug || input.title);
  const readingTime = input.reading_time_minutes || estimateReadingTime(input.content);
  const now = new Date().toISOString();
  const publishedAt = input.published_at || now;

  const sb = getSupabaseWriter();
  if (sb) {
    const payload = {
      title: input.title,
      slug: cleanSlug,
      excerpt: input.excerpt,
      content: input.content,
      category_id: input.category_id,
      author_id: input.author_id,
      featured_image_url: input.featured_image_url || '/images/placeholders/blog-default.svg',
      reading_time_minutes: readingTime,
      status: input.status,
      is_featured: input.is_featured,
      published_at: publishedAt,
    };
    const query = input.id
      ? sb.from('blog_posts').update(payload).eq('id', input.id).select().single()
      : sb.from('blog_posts').insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as BlogPost;
  }

  return mutateLocalDb((db) => {
    if (input.id) {
      const idx = db.blog_posts.findIndex((p) => p.id === input.id);
      if (idx === -1) throw new Error('Blog post not found');
      const updated: BlogPost = {
        ...db.blog_posts[idx],
        ...input,
        slug: cleanSlug,
        reading_time_minutes: readingTime,
        published_at: publishedAt,
        updated_at: now,
      };
      db.blog_posts[idx] = updated;
      return updated;
    }
    const created: BlogPost = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      slug: cleanSlug,
      reading_time_minutes: readingTime,
      published_at: publishedAt,
      created_at: now,
      updated_at: now,
    };
    db.blog_posts.unshift(created);
    return created;
  });
}

export async function deleteBlogPost(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('blog_posts').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.blog_posts = db.blog_posts.filter((p) => p.id !== id);
  });
}

export async function upsertEvent(
  input: Omit<CradrEvent, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<CradrEvent> {
  const cleanSlug = slugify(input.slug || input.title);
  const now = new Date().toISOString();

  const sb = getSupabaseWriter();
  if (sb) {
    const payload = { ...input, slug: cleanSlug };
    delete payload.id;
    const query = input.id
      ? sb.from('events').update(payload).eq('id', input.id).select().single()
      : sb.from('events').insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as CradrEvent;
  }

  return mutateLocalDb((db) => {
    if (input.id) {
      const idx = db.events.findIndex((e) => e.id === input.id);
      if (idx === -1) throw new Error('Event not found');
      const updated: CradrEvent = {
        ...db.events[idx],
        ...input,
        slug: cleanSlug,
        updated_at: now,
      };
      db.events[idx] = updated;
      return updated;
    }
    const created: CradrEvent = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      slug: cleanSlug,
      created_at: now,
      updated_at: now,
    };
    db.events.unshift(created);
    return created;
  });
}

export async function deleteEvent(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('events').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.events = db.events.filter((e) => e.id !== id);
  });
}

export async function upsertNewsletter(
  input: Omit<Newsletter, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<Newsletter> {
  const cleanSlug = slugify(input.slug || input.title);
  const now = new Date().toISOString();

  const sb = getSupabaseWriter();
  if (sb) {
    if (input.is_latest) {
      await sb.from('newsletters').update({ is_latest: false }).neq('id', input.id || '00000000-0000-0000-0000-000000000000');
    }
    const payload = { ...input, slug: cleanSlug };
    delete payload.id;
    const query = input.id
      ? sb.from('newsletters').update(payload).eq('id', input.id).select().single()
      : sb.from('newsletters').insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as Newsletter;
  }

  return mutateLocalDb((db) => {
    if (input.is_latest) {
      db.newsletters.forEach((n) => {
        n.is_latest = false;
      });
    }
    if (input.id) {
      const idx = db.newsletters.findIndex((n) => n.id === input.id);
      if (idx === -1) throw new Error('Newsletter not found');
      const updated: Newsletter = {
        ...db.newsletters[idx],
        ...input,
        slug: cleanSlug,
        updated_at: now,
      };
      db.newsletters[idx] = updated;
      return updated;
    }
    const created: Newsletter = {
      id: `nl-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      slug: cleanSlug,
      created_at: now,
      updated_at: now,
    };
    db.newsletters.unshift(created);
    return created;
  });
}

export async function deleteNewsletter(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('newsletters').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.newsletters = db.newsletters.filter((n) => n.id !== id);
  });
}

export async function upsertJudgementDigest(
  input: Omit<JudgementDigest, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<JudgementDigest> {
  const cleanSlug = slugify(input.slug || input.case_title);
  const now = new Date().toISOString();

  const sb = getSupabaseWriter();
  if (sb) {
    const payload = { ...input, slug: cleanSlug };
    delete payload.id;
    const query = input.id
      ? sb.from('judgement_digests').update(payload).eq('id', input.id).select().single()
      : sb.from('judgement_digests').insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as JudgementDigest;
  }

  return mutateLocalDb((db) => {
    if (input.id) {
      const idx = db.judgement_digests.findIndex((d) => d.id === input.id);
      if (idx === -1) throw new Error('Judgement digest not found');
      const updated: JudgementDigest = {
        ...db.judgement_digests[idx],
        ...input,
        slug: cleanSlug,
        updated_at: now,
      };
      db.judgement_digests[idx] = updated;
      return updated;
    }
    const created: JudgementDigest = {
      id: `jd-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      slug: cleanSlug,
      created_at: now,
      updated_at: now,
    };
    db.judgement_digests.unshift(created);
    return created;
  });
}

export async function deleteJudgementDigest(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('judgement_digests').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.judgement_digests = db.judgement_digests.filter((d) => d.id !== id);
  });
}

export async function upsertArchiveEntry(
  input: Omit<ArchiveEntry, 'id' | 'created_at'> & { id?: string }
): Promise<ArchiveEntry> {
  const cleanSlug = slugify(input.slug || input.title);
  const now = new Date().toISOString();

  const sb = getSupabaseWriter();
  if (sb) {
    const payload = { ...input, slug: cleanSlug };
    delete payload.id;
    const query = input.id
      ? sb.from('archives').update(payload).eq('id', input.id).select().single()
      : sb.from('archives').insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as ArchiveEntry;
  }

  return mutateLocalDb((db) => {
    if (input.id) {
      const idx = db.archives.findIndex((a) => a.id === input.id);
      if (idx === -1) throw new Error('Archive entry not found');
      const updated: ArchiveEntry = {
        ...db.archives[idx],
        ...input,
        slug: cleanSlug,
      };
      db.archives[idx] = updated;
      return updated;
    }
    const created: ArchiveEntry = {
      id: `arch-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      slug: cleanSlug,
      created_at: now,
    };
    db.archives.unshift(created);
    return created;
  });
}

export async function deleteArchiveEntry(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('archives').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.archives = db.archives.filter((a) => a.id !== id);
  });
}

export async function upsertPerson(
  kind: 'team' | 'editorial' | 'alumni',
  input: Record<string, unknown> & { id?: string }
) {
  const sb = getSupabaseWriter();
  const table =
    kind === 'team' ? 'team_members' : kind === 'editorial' ? 'editorial_board' : 'alumni';

  if (sb) {
    const payload = { ...input };
    delete payload.id;
    const query = input.id
      ? sb.from(table).update(payload).eq('id', input.id).select().single()
      : sb.from(table).insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
  }

  return mutateLocalDb((db) => {
    const now = new Date().toISOString();
    if (kind === 'team') {
      const item = input as unknown as TeamMember;
      if (item.id) {
        const idx = db.team_members.findIndex((m) => m.id === item.id);
        if (idx === -1) throw new Error('Team member not found');
        db.team_members[idx] = { ...db.team_members[idx], ...item };
        return db.team_members[idx];
      }
      const created: TeamMember = {
        ...item,
        id: `tm-${crypto.randomUUID().slice(0, 8)}`,
        created_at: now,
      };
      db.team_members.push(created);
      return created;
    }

    if (kind === 'editorial') {
      const item = input as unknown as EditorialBoardMember;
      if (item.id) {
        const idx = db.editorial_board.findIndex((m) => m.id === item.id);
        if (idx === -1) throw new Error('Editorial board member not found');
        db.editorial_board[idx] = { ...db.editorial_board[idx], ...item };
        return db.editorial_board[idx];
      }
      const created: EditorialBoardMember = {
        ...item,
        id: `eb-${crypto.randomUUID().slice(0, 8)}`,
        created_at: now,
      };
      db.editorial_board.push(created);
      return created;
    }

    const item = input as unknown as AlumniMember;
    if (item.id) {
      const idx = db.alumni.findIndex((m) => m.id === item.id);
      if (idx === -1) throw new Error('Alumni member not found');
      db.alumni[idx] = { ...db.alumni[idx], ...item };
      return db.alumni[idx];
    }
    const created: AlumniMember = {
      ...item,
      id: `al-${crypto.randomUUID().slice(0, 8)}`,
      created_at: now,
    };
    db.alumni.push(created);
    return created;
  });
}

export async function deletePerson(kind: 'team' | 'editorial' | 'alumni', id: string): Promise<void> {
  const sb = getSupabaseWriter();
  const table =
    kind === 'team' ? 'team_members' : kind === 'editorial' ? 'editorial_board' : 'alumni';
  if (sb) {
    const { error } = await sb.from(table).delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    if (kind === 'team') db.team_members = db.team_members.filter((m) => m.id !== id);
    if (kind === 'editorial') db.editorial_board = db.editorial_board.filter((m) => m.id !== id);
    if (kind === 'alumni') db.alumni = db.alumni.filter((m) => m.id !== id);
  });
}

export async function updateBlogSubmissionStatus(
  id: string,
  status: SubmissionStatus,
  reviewer_notes: string
): Promise<BlogSubmission> {
  const now = new Date().toISOString();
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('blog_submissions')
      .update({ status, reviewer_notes, updated_at: now })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BlogSubmission;
  }
  return mutateLocalDb((db) => {
    const sub = db.blog_submissions.find((s) => s.id === id);
    if (!sub) throw new Error('Submission not found');
    sub.status = status;
    sub.reviewer_notes = reviewer_notes;
    sub.updated_at = now;
    return sub;
  });
}

export async function updateContactEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<ContactEnquiry> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('contact_enquiries')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ContactEnquiry;
  }
  return mutateLocalDb((db) => {
    const enq = db.contact_enquiries.find((e) => e.id === id);
    if (!enq) throw new Error('Enquiry not found');
    enq.status = status;
    return enq;
  });
}

export async function deleteContactEnquiry(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('contact_enquiries').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.contact_enquiries = db.contact_enquiries.filter((e) => e.id !== id);
  });
}

export async function deleteNewsletterSubscriber(id: string): Promise<void> {
  const sb = getSupabaseWriter();
  if (sb) {
    const { error } = await sb.from('newsletter_subscribers').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.newsletter_subscribers = db.newsletter_subscribers.filter((s) => s.id !== id);
  });
}

export async function updateSiteSettings(
  input: Omit<SiteSettings, 'id' | 'updated_at'>
): Promise<SiteSettings> {
  const now = new Date().toISOString();
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('site_settings')
      .upsert({ id: 'default', ...input, updated_at: now })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  return mutateLocalDb((db) => {
    db.site_settings = {
      id: 'default',
      ...input,
      updated_at: now,
    };
    return db.site_settings;
  });
}

export async function createAuthor(input: Omit<Author, 'id' | 'created_at' | 'slug'>): Promise<Author> {
  const slug = slugify(input.name);
  const now = new Date().toISOString();
  const sb = getSupabaseWriter();
  if (sb) {
    const { data, error } = await sb
      .from('authors')
      .insert({ ...input, slug })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Author;
  }
  return mutateLocalDb((db) => {
    const created: Author = {
      id: `auth-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      slug,
      created_at: now,
    };
    db.authors.push(created);
    return created;
  });
}
