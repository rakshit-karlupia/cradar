import type { Metadata } from 'next';
import { AdminPageWrapper } from '@/components/admin/AdminPageWrapper';
import { PeopleManager } from '@/components/admin/PeopleManager';
import {
  getAlumni,
  getEditorialBoard,
  getTeamMembers,
} from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'Manage Team, Board & Alumni | CRADR Admin',
  robots: { index: false, follow: false },
};

export default function AdminPeoplePage() {
  return (
    <AdminPageWrapper
      render={async (admin) => {
        const [team, editorial, alumni] = await Promise.all([
          getTeamMembers(true),
          getEditorialBoard(true),
          getAlumni(true),
        ]);
        return (
          <PeopleManager
            initialTeam={team}
            initialEditorial={editorial}
            initialAlumni={alumni}
            canEdit={['super_admin', 'editor'].includes(admin.role)}
          />
        );
      }}
    />
  );
}
