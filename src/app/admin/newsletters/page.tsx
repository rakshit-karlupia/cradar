import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { NewslettersManager } from '@/components/admin/NewslettersManager';
import { getNewsletters } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Manage Newsletters | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminNewslettersPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const items = await getNewsletters(true);
        return (
          <NewslettersManager
            initialItems={items}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
