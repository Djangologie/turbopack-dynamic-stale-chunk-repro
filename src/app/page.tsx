import { Dashboard } from "@/components/Dashboard"

export default function Home() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Turbopack stale dynamic chunk reproduction</h1>
      <p>
        This demonstrates a bug where <code>next/dynamic</code> lazy chunks use a stale
        module graph after source file edits in Turbopack dev mode, causing hydration
        mismatches when combined with a persisted Zustand store.
      </p>
      <hr style={{ margin: "1rem 0" }} />
      <Dashboard />
    </main>
  )
}
