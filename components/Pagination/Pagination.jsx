import "./Pagination.css";

export default function Pagination({ currentPage, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const windowSize = 5;
  let start = Math.max(1, currentPage - Math.floor(windowSize / 2));
  let end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);

  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn"
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage <= 1}
      >
        ← Prev
      </button>

      {start > 1 && (
        <>
          <button
            type="button"
            className="pagination__btn"
            onClick={() => onChange(1)}
          >
            1
          </button>
          {start > 2 && <span className="pagination__dots">…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`pagination__btn ${
            p === currentPage ? "pagination__btn--active" : ""
          }`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span className="pagination__dots">…</span>
          )}
          <button
            type="button"
            className="pagination__btn"
            onClick={() => onChange(totalPages)}
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        className="pagination__btn"
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
      >
        Next →
      </button>
    </nav>
  );
}