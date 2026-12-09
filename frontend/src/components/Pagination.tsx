import { Button } from "./ui";

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages: number[] = [];
  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, start + 4);
  for (let index = start; index <= end; index++) pages.push(index);

  return (
    <div className="flex items-center justify-center gap-1 py-8">
      <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      {pages.map((pageNumber) => (
        <button
          key={pageNumber}
          onClick={() => onChange(pageNumber)}
          className={
            pageNumber === page
              ? "h-8 w-9 rounded bg-brand text-xs font-bold text-white"
              : "h-8 w-9 rounded border border-line bg-white text-xs font-semibold text-ink hover:border-brand"
          }
        >
          {pageNumber + 1}
        </button>
      ))}
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
