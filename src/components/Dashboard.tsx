"use client"

import { useState, useEffect, useCallback } from "react"
import dynamic from "next/dynamic"
import { useItemStore } from "@/stores/item-store"
import { Pagination } from "./Pagination"

/**
 * ItemCard is loaded via next/dynamic.
 *
 * This is the core of the bug: after editing format-utils.ts (which ItemCard
 * imports), Turbopack's lazy chunk for ItemCard retains a stale module graph.
 * The chunk hash does NOT change, so even rm -rf .next + restart doesn't help.
 */
const ItemCard = dynamic(() => import("./ItemCard"), {
  ssr: false,
  loading: () => <div style={{ height: 60, background: "#f5f5f5", borderRadius: 8, marginBottom: "0.5rem" }} />,
})

const PAGE_SIZE = 5
const SEED_ITEMS = [
  { id: "1", title: "Introduction to React Server Components", category: "react" },
  { id: "2", title: "Understanding Turbopack internals", category: "tooling" },
  { id: "3", title: "Zustand persist middleware deep dive", category: "state" },
  { id: "4", title: "Next.js App Router migration guide", category: "next" },
  { id: "5", title: "CSS-in-JS performance benchmarks", category: "css" },
  { id: "6", title: "TypeScript 5.7 new features overview", category: "typescript" },
  { id: "7", title: "Edge Functions vs Serverless Functions", category: "infra" },
  { id: "8", title: "React 19 hydration recovery internals", category: "react" },
  { id: "9", title: "Streaming SSR with Suspense boundaries", category: "next" },
  { id: "10", title: "Building real-time features with WebSockets", category: "infra" },
  { id: "11", title: "Database indexing strategies for performance", category: "database" },
  { id: "12", title: "Authentication patterns in modern web apps", category: "security" },
]

export function Dashboard() {
  const items = useItemStore((s) => s.items)
  const setItems = useItemStore((s) => s.setItems)

  // --- SSR hydration guard ---
  // Server renders with empty store (no localStorage).
  // Client may have 12 items from a previous visit (Zustand persist).
  // Without this guard, the structural mismatch (0 items vs 12 items)
  // triggers React 19 recovery which corrupts the DOM.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const displayItems = mounted ? items : []
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(displayItems.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = displayItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleSeed = useCallback(() => {
    setItems(SEED_ITEMS)
  }, [setItems])

  const handleClear = useCallback(() => {
    setItems([])
    setPage(1)
  }, [setItems])

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: "1rem" }}>
        <button onClick={handleSeed} style={{ padding: "6px 16px", cursor: "pointer" }}>
          Seed 12 items
        </button>
        <button onClick={handleClear} style={{ padding: "6px 16px", cursor: "pointer" }}>
          Clear
        </button>
      </div>

      <p style={{ color: "#666", marginBottom: "0.5rem" }}>
        {mounted
          ? `${displayItems.length} items — page ${safePage} of ${totalPages}`
          : "Loading…"}
      </p>

      {/* This key forces a clean remount after hydration to avoid stale DOM */}
      <div key={String(mounted)}>
        {pageItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
        {displayItems.length === 0 && mounted && (
          <p style={{ color: "#999" }}>No items. Click &ldquo;Seed 12 items&rdquo; to populate.</p>
        )}
      </div>

      <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setPage} />
    </div>
  )
}
