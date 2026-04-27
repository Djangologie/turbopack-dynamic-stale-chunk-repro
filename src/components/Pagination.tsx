"use client"

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

/**
 * Simple pagination — demonstrates the NaN corruption path.
 *
 * When React 19 recovery fires due to hydration mismatch (server: 0 items,
 * client: N items from persisted store), the recovered state can produce
 * NaN values for currentPage/totalPages because the component tree is
 * reconstructed with partially-stale props.
 */
export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  // Guard against NaN — without this, "NaN of NaN" renders after recovery
  const safeCurrent = Number.isFinite(currentPage) ? currentPage : 1
  const safeTotal = Number.isFinite(totalPages) ? totalPages : 1

  if (safeTotal <= 1) {
    // Always render placeholder to avoid structural mismatch (null vs div)
    return <div style={{ height: 40 }} />
  }

  return (
    <div style={{ display: "flex", gap: 8, padding: "1rem 0" }}>
      {Array.from({ length: safeTotal }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          style={{
            padding: "4px 10px",
            fontWeight: p === safeCurrent ? 700 : 400,
            border: p === safeCurrent ? "2px solid #000" : "1px solid #ccc",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          {String(p)}
        </button>
      ))}
    </div>
  )
}
