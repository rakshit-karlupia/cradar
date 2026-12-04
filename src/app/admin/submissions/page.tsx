import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { SubmissionsManager } from '@/components/admin/SubmissionsManager';
import { getBlogSubmissions } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Review Blog Submissions | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminSubmissionsPage() {
  return (
    <AdminPageWrapper
      render={async () => {
        const submissions = await getBlogSubmissions();
        return <SubmissionsManager initialSubmissions={submissions} />;
      }}
    />
  );
}
