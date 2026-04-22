import { AdminReviewsPanel } from "@/components/admin/admin-reviews-panel"

export default function AdminReviewsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-[var(--maroon)]">
          Reviews
        </h1>
        <p className="text-ink-muted mt-1 text-sm">
          Approve, reply to, or remove reviews submitted by guests. Only approved reviews are shown publicly.
        </p>
      </div>
      <AdminReviewsPanel />
    </div>
  )
}
