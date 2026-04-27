# Reproduction: `next/dynamic` lazy chunk uses stale module graph after source edits (Turbopack)

## Environment

- **Next.js**: 16.1.6
- **React**: 19.2.4
- **Zustand**: 5.0.11
- **Node**: 22+
- **OS**: macOS 14.7.4 (Sonoma), also tested on macOS 15

## Bug summary

When using `next/dynamic` in Turbopack dev mode, editing a module imported by the dynamically-loaded component does NOT properly invalidate the lazy chunk. The chunk hash stays the same, so the browser loads the old version. This persists even after:

- Hard refresh
- `rm -rf .next` + server restart
- Complete `node_modules` reinstall

The same code works correctly with `next build` + `next start` (Webpack).

## Steps to reproduce

### Step 1 — Initial load (works fine)

```bash
npm install
npm run dev
```

Open http://localhost:3000. Click "Seed 12 items". You should see 12 items rendered as cards with `[CATEGORY]` prefix and formatted titles. The items persist in localStorage.

### Step 2 — Edit the imported utility module

Open `src/lib/format-utils.ts` and change the `formatCategory` function:

```diff
  export function formatCategory(cat: string): string {
-   return `[${cat.toUpperCase()}]`
+   return `>> ${cat.toUpperCase()} <<`
  }
```

Save the file.

### Step 3 — Observe the stale chunk

**Expected**: HMR updates the cards to show `>> REACT <<` instead of `[REACT]`.

**Actual (Bug)**: One of these happens:
1. The cards still show `[REACT]` — the old format (stale chunk)
2. The page crashes with `TypeError: formatCategory is not a function` (module factory evicted but chunk not re-linked)
3. The page crashes with `Error: Module factory is not available. It might have been deleted in an HMR update.`

### Step 4 — Verify it persists across restarts

```bash
# Stop the dev server (Ctrl+C)
rm -rf .next
npm run dev
```

Refresh the page. The bug persists — the chunk hash hasn't changed.

### Step 5 — Verify production build works

```bash
npm run build
npm start
```

Open http://localhost:3000. Everything works correctly — Webpack generates proper chunk hashes.

## Additional context: Hydration corruption with persisted stores

The stale chunk issue compounds with persisted Zustand stores to cause DOM corruption:

1. **First visit**: Store is empty → server and client both render 0 items → no mismatch
2. **Seed items** → 12 items saved to localStorage
3. **Reload page**: Server renders 0 items (no localStorage on server). Client hydrates with 12 items from persisted store.
4. **Structural mismatch** triggers React 19's error recovery, which reconstructs the component tree but with partially-stale props.
5. Combined with the stale dynamic chunk, the recovered DOM shows corrupted state: `NaN of NaN` in pagination, missing CSS classes, broken event handlers.

The `mounted` guard in `Dashboard.tsx` is a workaround (render empty on server, real data after mount). But the underlying stale chunk issue means the workaround itself can fail — the guard runs against a stale module factory.

## Workaround

Replace `next/dynamic` with a static import. This avoids the lazy chunk path entirely:

```diff
- const ItemCard = dynamic(() => import("./ItemCard"), { ssr: false })
+ import ItemCard from "./ItemCard"
```

This confirms the issue is specific to `next/dynamic`'s chunk management in Turbopack.

## Files

| File | Role |
|---|---|
| `src/components/Dashboard.tsx` | Main component, uses `next/dynamic` to load ItemCard |
| `src/components/ItemCard.tsx` | Dynamically loaded, imports from `format-utils.ts` |
| `src/lib/format-utils.ts` | The module to edit in step 2 — triggers stale chunk |
| `src/stores/item-store.ts` | Zustand + persist — triggers hydration mismatch path |
| `src/components/Pagination.tsx` | Shows NaN corruption when recovery fires |
