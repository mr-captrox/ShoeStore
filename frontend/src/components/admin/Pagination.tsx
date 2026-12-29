interface PaginationProps {
  page: number;
  pageSize: number;
  count: number;
  onPageChange: (page: number) => void;
}

const PAGE_BUTTON =
  'cursor-pointer rounded-[0.4rem] border border-line bg-card px-3 py-1.5 text-[0.85rem] font-semibold text-ink transition duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45';

export function Pagination({ page, pageSize, count, onPageChange }: PaginationProps) {
  if (count <= 0) return null;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, count);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[0.85rem] text-muted">
      <span>
        Showing {from}–{to} of {count}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={PAGE_BUTTON}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className={PAGE_BUTTON}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
