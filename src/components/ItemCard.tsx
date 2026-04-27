"use client"

import { formatCategory, formatTitle } from "@/lib/format-utils"
import type { Item } from "@/stores/item-store"

/**
 * This component is loaded via next/dynamic in Dashboard.tsx.
 *
 * It imports from format-utils.ts — the cross-module import that Turbopack
 * fails to re-resolve after the source file changes (stale chunk bug).
 *
 * When the module factory becomes unavailable (evicted by HMR but chunk hash
 * not updated), this crashes with:
 *   TypeError: formatCategory is not a function
 * or:
 *   Error: Module factory is not available. It might have been deleted in an HMR update.
 */
export default function ItemCard({ item }: { item: Item }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: 8,
        padding: "0.75rem",
        marginBottom: "0.5rem",
      }}
    >
      <span style={{ color: "#666", fontSize: "0.8rem" }}>
        {formatCategory(item.category)}
      </span>
      <div style={{ fontWeight: 600 }}>{formatTitle(item.title)}</div>
    </div>
  )
}
