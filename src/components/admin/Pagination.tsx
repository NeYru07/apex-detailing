import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  pageCount,
  total,
  onChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const btn =
    "grid size-9 place-items-center rounded-full transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-zinc-500">
      <p>Всего: {total}</p>
      {pageCount > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Предыдущая страница"
            disabled={page === 0}
            onClick={() => onChange(page - 1)}
            className={btn}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span>
            {page + 1} / {pageCount}
          </span>
          <button
            type="button"
            aria-label="Следующая страница"
            disabled={page >= pageCount - 1}
            onClick={() => onChange(page + 1)}
            className={btn}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
