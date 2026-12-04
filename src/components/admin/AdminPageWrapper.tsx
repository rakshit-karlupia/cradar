import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import type { AdminRole, AdminUser } from '@/types/database';
import { getAuthMode, getCurrentAdmin } from '@/lib/auth/session';
import { AdminShell } from './AdminShell';

async function GuardedAdmin({
  allowedRoles,
  render,
}: {
  allowedRoles: AdminRole[];
  render: (admin: AdminUser) => Promise<React.ReactNode> | React.ReactNode;
}) {
  await connection();
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect('/admin/login');
  }
  const authMode = getAuthMode();

  if (!allowedRoles.includes(admin.role)) {
    return (
      <AdminShell admin={admin} authMode={authMode}>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-amber-900">
          <h1 className="font-serif text-2xl font-bold">Access Restricted</h1>
          <p className="mt-2 text-sm">
            Your role (<code>{admin.role}</code>) does not have permission to access this module.
          </p>
        </div>
      </AdminShell>
    );
  }

  const content = await render(admin);
  return (
    <AdminShell admin={admin} authMode={authMode}>
      {content}
    </AdminShell>
  );
}

export function AdminPageWrapper({
  allowedRoles = ['super_admin', 'editor', 'reviewer'],
  render,
}: {
  allowedRoles?: AdminRole[];
  render: (admin: AdminUser) => Promise<React.ReactNode> | React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-sm text-[#718096]">
          Loading CRADR Admin Dashboard...
        </div>
      }
    >
      <GuardedAdmin allowedRoles={allowedRoles} render={render} />
    </Suspense>
  );
}
