import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { EventsManager } from '@/components/admin/EventsManager';
import { getEventRegistrations, getEvents } from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Manage Events | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminEventsPage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const [events, registrations] = await Promise.all([
          getEvents({ includeDrafts: true }),
          getEventRegistrations(),
        ]);
        return (
          <EventsManager
            initialEvents={events}
            initialRegistrations={registrations}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
