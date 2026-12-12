import { useState, type FormEvent } from 'react'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { celebrationsQuery, themeCardBg } from '@/lib/queries'

export const Route = createFileRoute('/celebrations')({
  head: () => ({
    meta: [{ title: 'Celebrations — Sama Digital Foundation' }],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(celebrationsQuery),
  component: CelebrationsPage,
})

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

  const addCelebration = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('celebrations').insert({
        celebration_date: dateLabel.trim().toUpperCase() || 'THIS MONTH',
        title: title.trim(),
        description: description.trim(),
        theme_color: themeColor,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: async () => {
      setDateLabel('')
      setTitle('')
      setDescription('')
      setShowForm(false)
      await qc.invalidateQueries({ queryKey: ['celebrations'] })
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return
    addCelebration.mutate()
  }

  return (
    <section className="max-w-3xl">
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
          className="mt-6 space-y-3 rounded-2xl border border-border bg-[#f4efe7] p-6 animate-note-pop"
        >
          <h2 className="font-display text-lg font-medium text-foreground">
            Add a team milestone
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              placeholder="Date (e.g. DECEMBER 12)"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="rounded-xl border border-input bg-white px-3.5 py-2 text-sm outline-hidden focus:border-primary"
            />
            <select
              value={themeColor}
              onChange={(e) =>
                setThemeColor(e.target.value as 'sage' | 'blush' | 'cream')
              }
              className="rounded-xl border border-input bg-white px-3.5 py-2 text-sm outline-hidden focus:border-primary"
            >
              <option value="sage">Soft Sage</option>
              <option value="blush">Warm Blush</option>
              <option value="cream">Golden Cream</option>
            </select>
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
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={addCelebration.isPending}
              className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground cursor-pointer"
            >
              {addCelebration.isPending ? 'Sharing…' : 'Post celebration'}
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

      <div className="mt-8 space-y-5">
        {celebrations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/70 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No celebrations posted yet. Click &ldquo;Share a celebration&rdquo; above to add the first milestone!
            </p>
          </div>
        ) : (
          celebrations.map((item) => (
            <article
              key={item.id}
              className={`rounded-2xl p-7 transition hover:shadow-soft ${themeCardBg(item.theme_color)}`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {item.celebration_date}
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium leading-snug text-foreground">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                {item.description}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
