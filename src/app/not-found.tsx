import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';

export default function NotFoundPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
          404 · Page Not Found
        </p>
        <h1 className="font-serif text-4xl font-bold text-[#102C46]">
          Requested Record Not Found
        </h1>
        <p className="text-base text-[#718096]">
          The page, publication, or event URL you requested may have moved or been
          archived.
        </p>
        <div className="pt-4 flex justify-center gap-4">
          <Link
            href="/"
            className="rounded-md bg-[#102C46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] transition-colors"
          >
            Return Home
          </Link>
          <Link
            href="/search"
            className="rounded-md border border-[#dce4ec] px-5 py-2.5 text-sm font-semibold text-[#102C46] hover:border-[#147DB5]"
          >
            Search Repository
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
