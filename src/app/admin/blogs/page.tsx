import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { BlogsManager } from '@/components/admin/BlogsManager';
import { getAuthors, getBlogCategories, getBlogPosts } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Manage Blogs | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminBlogsPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const [posts, categories, authors] = await Promise.all([
          getBlogPosts({ includeDrafts: true }),
          getBlogCategories(),
          getAuthors(),
        ]);
        return (
          <BlogsManager
            initialPosts={posts}
            categories={categories}
            initialAuthors={authors}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
