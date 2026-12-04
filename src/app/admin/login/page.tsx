import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getAuthMode, getCurrentAdmin } from '@/lib/auth/session';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

async function AdminLoginContent() {
  await connection();
  const admin = await getCurrentAdmin();
  if (admin) {
    redirect('/admin');
  }
  const authMode = getAuthMode();
  return <AdminLoginForm authMode={authMode} />;
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-4 py-12">
      <Suspense fallback={<div className="text-sm text-[#718096]">Checking session...</div>}>
        <AdminLoginContent />
      </Suspense>
    </div>
  );
}
