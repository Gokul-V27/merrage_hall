"use client"

import { useRef, useState } from "react"
import useSWR from "swr"
import { Upload, Trash2, Pencil, Check, X, Loader2, ImagePlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { Photo } from "@/lib/types"

const CATEGORIES = ["Hall Interior", "Ceremony", "Reception", "Decoration"]

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function AdminPhotosManager({ initialPhotos }: { initialPhotos: Photo[] }) {
  const { data: photos, mutate } = useSWR<Photo[]>("/api/photos", fetcher, {
    fallbackData: initialPhotos,
  })

  const [dragging, setDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState<string>(CATEGORIES[0])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a JPG, PNG, or WebP image")
      return
    }
    // Simulate progress for UX
    setUploadProgress(10)
    const timer = setInterval(() => {
      setUploadProgress((p) => Math.min(90, p + 15))
    }, 120)
    try {
      const dataUrl = await fileToDataUrl(file)
      clearInterval(timer)
      setUploadProgress(100)
      setPreviewUrl(dataUrl)
      setTitle(file.name.replace(/\.[^.]+$/, ""))
    } catch {
      clearInterval(timer)
      setUploadProgress(0)
      toast.error("Failed to read image")
    }
  }

  async function savePhoto() {
    if (!previewUrl) return
    setSaving(true)
    try {
      const res = await fetch("/api/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: previewUrl, title, category }),
      })
      if (!res.ok) throw new Error("Failed to save")
      await mutate()
      toast.success("Photo added to gallery")
      setPreviewUrl(null)
      setTitle("")
      setUploadProgress(0)
    } catch {
      toast.error("Could not save photo")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Upload zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files?.[0]
          if (file) handleFile(file)
        }}
        onClick={() => fileRef.current?.click()}
        className={cn(
          "rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition bg-white",
          dragging
            ? "border-[var(--maroon)] bg-[var(--cream)]"
            : "border-border hover:border-[var(--maroon)] hover:bg-[var(--cream)]/50",
        )}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
          className="hidden"
        />
        <div className="mx-auto h-14 w-14 rounded-full bg-[var(--cream)] text-[var(--maroon)] flex items-center justify-center">
          <Upload className="h-6 w-6" />
        </div>
        <p className="mt-4 font-serif text-lg font-bold text-[var(--maroon)]">
          Drag photos here or click to upload
        </p>
        <p className="text-xs text-ink-muted mt-1">Accepts JPG, PNG, WebP</p>
      </div>

      {/* Save form when preview exists */}
      {previewUrl && (
        <div className="rounded-2xl bg-white border border-border p-6 grid gap-5 md:grid-cols-[200px_1fr] animate-fade-in">
          <img
            src={previewUrl || "/placeholder.svg"}
            alt="Preview"
            className="w-full aspect-square object-cover rounded-xl"
          />
          <div className="space-y-4">
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div>
                <div className="text-xs text-ink-muted mb-1">Processing...</div>
                <Progress value={uploadProgress} />
              </div>
            )}
            <div>
              <Label>Photo Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Grand Mandap"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={savePhoto}
                disabled={saving || !title}
                className="rounded-full bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)]"
              >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ImagePlus className="h-4 w-4 mr-2" />}
                Save Photo
              </Button>
              <Button
                variant="outline"
                onClick={() => { setPreviewUrl(null); setTitle(""); setUploadProgress(0) }}
                className="rounded-full"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      <div>
        <h2 className="font-serif text-xl font-bold text-[var(--maroon)] mb-4">
          Current Photos ({photos?.length || 0})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {(photos || []).map((p) => (
            <AdminPhotoCard key={p.id} photo={p} onChanged={() => mutate()} />
          ))}
        </div>
      </div>
    </div>
  )
}

function AdminPhotoCard({ photo, onChanged }: { photo: Photo; onChanged: () => void }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(photo.title)
  const [category, setCategory] = useState(photo.category)
  const [busy, setBusy] = useState(false)

  async function save() {
    setBusy(true)
    try {
      const res = await fetch(`/api/photos/${photo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category }),
      })
      if (!res.ok) throw new Error()
      setEditing(false)
      onChanged()
      toast.success("Photo updated")
    } catch {
      toast.error("Could not update photo")
    } finally {
      setBusy(false)
    }
  }

  async function del() {
    if (!confirm("Delete this photo? This cannot be undone.")) return
    setBusy(true)
    try {
      const res = await fetch(`/api/photos/${photo.id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      onChanged()
      toast.success("Photo deleted")
    } catch {
      toast.error("Could not delete photo")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-xl bg-white border border-border overflow-hidden card-soft">
      <div className="relative aspect-square">
        <img src={photo.url || "/placeholder.svg"} alt={photo.title} className="w-full h-full object-cover" />
      </div>
      <div className="p-3">
        {editing ? (
          <div className="space-y-2">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 text-sm" />
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-8 w-full text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button size="sm" onClick={save} disabled={busy} className="flex-1 h-8 rounded-full bg-[var(--maroon)] text-[var(--gold)] hover:bg-[var(--maroon-dark)]">
                <Check className="h-3.5 w-3.5 mr-1" /> Save
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="h-8 rounded-full">
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="font-semibold text-sm truncate text-ink">{photo.title}</div>
            <div className="text-xs text-ink-muted">{photo.category}</div>
            <div className="text-[10px] text-ink-muted mt-1">
              ID: {photo.id.slice(0, 10)} · {new Date(photo.uploadedAt).toLocaleDateString()}
            </div>
            <div className="flex gap-2 mt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditing(true)}
                disabled={busy}
                className="flex-1 h-8 rounded-full"
              >
                <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={del}
                disabled={busy}
                className="h-8 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
