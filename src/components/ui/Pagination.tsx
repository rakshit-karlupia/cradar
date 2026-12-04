import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Pagination({
  currentPage,
  totalPages,
  buildHref,
}: {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
      <Link
        href={buildHref(Math.max(1, currentPage - 1))}
        aria-disabled={currentPage <= 1}
        className={cn(
          'inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors',
          currentPage <= 1
            ? 'pointer-events-none border-[#dce4ec]/60 text-[#718096]/50'
            : 'border-[#dce4ec] text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5]'
        )}
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </Link>

      {pages.map((page) => (
        <Link
          key={page}
          href={buildHref(page)}
          aria-current={page === currentPage ? 'page' : undefined}
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm font-medium transition-colors',
            page === currentPage
              ? 'border-[#147DB5] bg-[#147DB5] text-white'
              : 'border-[#dce4ec] text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5]'
          )}
        >
          {page}
        </Link>
      ))}

      <Link
        href={buildHref(Math.min(totalPages, currentPage + 1))}
        aria-disabled={currentPage >= totalPages}
        className={cn(
          'inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors',
          currentPage >= totalPages
            ? 'pointer-events-none border-[#dce4ec]/60 text-[#718096]/50'
            : 'border-[#dce4ec] text-[#263442] hover:border-[#147DB5] hover:text-[#147DB5]'
        )}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}
