import { AdminPhotosManager } from "@/components/admin/admin-photos-manager"
import { getPhotos } from "@/lib/storage"

export default async function AdminPhotosPage() {
  const photos = await getPhotos()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[var(--maroon)]">Manage Photos</h1>
        <p className="text-sm text-ink-muted mt-1">
          Upload new photos and manage the public gallery.
        </p>
      </div>
      <AdminPhotosManager initialPhotos={photos} />
    </div>
  )
}
