import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { ArchivesManager } from '@/components/admin/ArchivesManager';
import { getArchives } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Manage Archives | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminArchivesPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const items = await getArchives({ includeDrafts: true });
        return (
          <ArchivesManager
            initialItems={items}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
