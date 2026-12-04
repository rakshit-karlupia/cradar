import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { SettingsManager } from '@/components/admin/SettingsManager';
import { getSiteSettings } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Site Settings | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminSettingsPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const settings = await getSiteSettings();
        return (
          <SettingsManager
            initialSettings={settings}
            canEdit={admin.role === 'super_admin'}
          />
        );
      }}
    />
  );
}
