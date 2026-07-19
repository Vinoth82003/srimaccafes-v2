import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
  className?: string;
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];

  if (current > 3) pages.push('ellipsis');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 2) pages.push('ellipsis');

  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  buildHref,
  className = '',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className={`flex justify-center items-center gap-2 ${className}`}
    >
      {hasPrev ? (
        <Link
          href={buildHref(currentPage - 1)}
          className="flex items-center justify-center w-10 h-10 rounded-md bg-muted text-foreground hover:bg-muted transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center justify-center w-10 h-10 rounded-md bg-muted text-muted-foreground cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" />
        </span>
      )}

      {pages.map((page, index) =>
        page === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={buildHref(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={`flex items-center justify-center min-w-10 h-10 px-3 rounded-md transition-colors ${
              page === currentPage
                ? 'bg-primary-600 text-white'
                : 'bg-muted text-foreground hover:bg-muted'
            }`}
          >
            {page}
          </Link>
        )
      )}

      {hasNext ? (
        <Link
          href={buildHref(currentPage + 1)}
          className="flex items-center justify-center w-10 h-10 rounded-md bg-muted text-foreground hover:bg-muted transition-colors"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center justify-center w-10 h-10 rounded-md bg-muted text-muted-foreground cursor-not-allowed">
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
