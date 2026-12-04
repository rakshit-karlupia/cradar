import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { EnquiriesManager } from '@/components/admin/EnquiriesManager';
import { getContactEnquiries } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Contact Enquiries | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminEnquiriesPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const enquiries = await getContactEnquiries();
        return (
          <EnquiriesManager
            initialEnquiries={enquiries}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
