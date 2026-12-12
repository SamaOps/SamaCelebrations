import { useState, type FormEvent } from 'react'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ImagePlus, Plus, X } from 'lucide-react'
import { CelebrationCard } from '@/components/CelebrationCard'
import { supabase } from '@/integrations/supabase/client'
import { popConfetti } from '@/lib/confetti'
import { celebrationsQuery } from '@/lib/queries'
import { uploadCelebrationImage } from '@/lib/uploadImage'

export const Route = createFileRoute('/celebrations')({
  head: () => ({
    meta: [{ title: 'Celebrations — Sama Digital Foundation' }],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(celebrationsQuery),
  component: CelebrationsPage,
})

const COLOR_OPTIONS: Array<{
  value: 'sage' | 'blush' | 'cream'
  label: string
  swatch: string
}> = [
  { value: 'sage', label: 'Green', swatch: 'bg-[#dce7db]' },
  { value: 'blush', label: 'Blush', swatch: 'bg-[#f2dfd8]' },
  { value: 'cream', label: 'Cream', swatch: 'bg-[#f5ebd9]' },
]

function CelebrationsPage() {
  const { data: celebrations } = useSuspenseQuery(celebrationsQuery)
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [dateLabel, setDateLabel] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [themeColor, setThemeColor] = useState<'sage' | 'blush' | 'cream'>(
    'sage',
  )
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const addCelebration = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('celebrations').insert({
        celebration_date: dateLabel.trim().toUpperCase() || 'THIS MONTH',
        title: title.trim(),
        description: description.trim(),
        theme_color: themeColor,
        image_url: imageUrls[0] ?? '',
        image_urls: imageUrls,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: async () => {
      setDateLabel('')
      setTitle('')
      setDescription('')
      setImageUrls([])
      setErrorMsg('')
      setShowForm(false)
      void popConfetti(0.6)
      await qc.invalidateQueries({ queryKey: ['celebrations'] })
    },
    onError: (err: Error) => {
      setErrorMsg(err.message || 'Could not post celebration.')
    },
  })

  const handleFilesChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const remaining = 3 - imageUrls.length
    if (remaining <= 0) return

    const picked = Array.from(files).slice(0, remaining)
    setIsUploading(true)
    setErrorMsg('')
    try {
      const uploaded = await Promise.all(
        picked.map((file) => uploadCelebrationImage(file, 'celebrations')),
      )
      setImageUrls((prev) => [...prev, ...uploaded].slice(0, 3))
    } catch {
      setErrorMsg('Could not upload one or more photos. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const removePhoto = (index: number) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (!title.trim() || !description.trim()) {
      setErrorMsg('Please add a title and story for this celebration.')
      return
    }
    addCelebration.mutate()
  }

  return (
    <section className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            CELEBRATIONS
          </p>
          <h1 className="mt-2 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
            There&apos;s always something worth celebrating.
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Share a celebration
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-2xl border border-border bg-[#f4efe7] p-6 shadow-soft animate-note-pop"
        >
          <h2 className="font-display text-lg font-medium text-foreground">
            Add a team milestone
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
            <input
              placeholder="Date (e.g. DECEMBER 12)"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="rounded-xl border border-input bg-white px-3.5 py-2 text-sm outline-hidden focus:border-primary"
            />

            {/* Visual Card Color Swatches */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Card color:
              </span>
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setThemeColor(opt.value)}
                  aria-pressed={themeColor === opt.value}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer',
                    themeColor === opt.value
                      ? 'border-primary bg-white text-foreground ring-2 ring-primary/20'
                      : 'border-input bg-white/70 text-muted-foreground hover:bg-white',
                  ].join(' ')}
                >
                  <span
                    className={`h-3 w-3 rounded-full border border-black/10 ${opt.swatch}`}
                    aria-hidden="true"
                  />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <input
            required
            placeholder="Milestone title (e.g. 500th Student Session! 🌱)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-input bg-white px-3.5 py-2 text-sm outline-hidden focus:border-primary"
          />

          <textarea
            required
            rows={3}
            placeholder="Share the story behind this moment..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-input bg-white px-3.5 py-2 text-sm outline-hidden focus:border-primary"
          />

          {/* Multi-Photo Upload (1–3 photos) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                Photos (up to 3 — 1 photo shows full banner, 2–3 photos make a
                Polaroid collage)
              </p>
              {imageUrls.length < 3 && (
                <label className="inline-flex items-center gap-1.5 rounded-full border border-input bg-white px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5 text-primary" />
                  {isUploading ? 'Uploading…' : 'Add photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isUploading}
                    onChange={(e) => {
                      void handleFilesChange(e.target.files)
                      e.target.value = ''
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {imageUrls.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {imageUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative h-20 w-24 overflow-hidden rounded-xl border border-border bg-white shadow-xs"
                  >
                    <img
                      src={url}
                      alt={`Selected photo ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-destructive">{errorMsg}</p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={addCelebration.isPending || isUploading}
              className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {isUploading
                ? 'Uploading photos…'
                : addCelebration.isPending
                  ? 'Sharing…'
                  : 'Post celebration'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {celebrations.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/70 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No celebrations posted yet. Click &ldquo;Share a celebration&rdquo;
              above to add the first milestone!
            </p>
          </div>
        ) : (
          celebrations.map((item) => (
            <CelebrationCard key={item.id} item={item} />
          ))
        )}
      </div>
    </section>
  )
}
