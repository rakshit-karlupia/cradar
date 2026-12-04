import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { DigestsManager } from '@/components/admin/DigestsManager';
import { getJudgementDigests } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Manage Judgement Digests | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminDigestsPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const items = await getJudgementDigests({ includeDrafts: true });
        return (
          <DigestsManager
            initialItems={items}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
