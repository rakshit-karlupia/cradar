import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { SubscribersManager } from '@/components/admin/SubscribersManager';
import { getNewsletterSubscribers } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Newsletter Subscribers | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminSubscribersPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const subscribers = await getNewsletterSubscribers();
        return (
          <SubscribersManager
            initialSubscribers={subscribers}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
