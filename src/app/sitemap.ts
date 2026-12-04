import type { MetadataRoute } from 'next';
import {
  getBlogPosts,
  getEvents,
  getJudgementDigests,
} from '@/lib/data/repository';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const staticLastModified = new Date('2026-02-01T00:00:00.000Z');
  const staticRoutes = [
    '',
    '/events',
    '/blog',
    '/blog/submit',
    '/newsletter',
    '/judgement-digests',
    '/archives',
    '/about',
    '/contact',
    '/search',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: staticLastModified,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const [posts, events, digests] = await Promise.all([
    getBlogPosts(),
    getEvents(),
    getJudgementDigests(),
  ]);

  const blogEntries = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at || post.published_at),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const eventEntries = events.map((event) => ({
    url: `${baseUrl}/events/${event.slug}`,
    lastModified: new Date(event.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const digestEntries = digests.map((digest) => ({
    url: `${baseUrl}/judgement-digests/${digest.slug}`,
    lastModified: new Date(digest.updated_at),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...eventEntries, ...blogEntries, ...digestEntries];
}
