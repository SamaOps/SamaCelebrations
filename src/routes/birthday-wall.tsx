import { useMemo, useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import { AddBirthdayModal } from '@/components/AddBirthdayModal'
import { TeammateCard } from '@/components/TeammateCard'
import { TeammateWishesModal } from '@/components/TeammateWishesModal'
import { FULL_MONTHS, type Birthday, daysUntil } from '@/lib/birthdays'
import { birthdaysQuery, memoryNotesQuery } from '@/lib/queries'

export const Route = createFileRoute('/birthday-wall')({
  head: () => ({
    meta: [{ title: 'Birthday Wall — Sama Digital Foundation' }],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(birthdaysQuery),
      context.queryClient.ensureQueryData(memoryNotesQuery),
    ])
  },
  component: BirthdayWallPage,
})

function BirthdayWallPage() {
  const { data: birthdays } = useSuspenseQuery(birthdaysQuery)
  const { data: memoryNotes } = useSuspenseQuery(memoryNotesQuery)
  const today = useMemo(() => new Date(), [])
  const [wallMonth, setWallMonth] = useState<number>(today.getMonth() + 1)
  const [wallSearch, setWallSearch] = useState('')
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedPerson, setSelectedPerson] = useState<Birthday | null>(null)

  const wallPeople = useMemo(() => {
    const q = wallSearch.trim().toLowerCase()
    return birthdays
      .filter((b) => {
        if (b.birth_month !== wallMonth) return false
        if (!q) return true
        return `${b.name} ${b.team}`.toLowerCase().includes(q)
      })
      .sort((a, b) => a.birth_day - b.birth_day)
  }, [birthdays, wallMonth, wallSearch])

  return (
    <section>
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        BIRTHDAY WALL
      </p>
      <h1 className="mt-2 max-w-lg font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
        Another year of being wonderfully you.
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Celebrating the people who make Sama Digital Foundation what it is.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setWallMonth((m) => (m === 1 ? 12 : m - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-input bg-card text-foreground transition hover:bg-muted cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[110px] text-center font-display text-lg font-medium text-foreground">
            {FULL_MONTHS[wallMonth - 1]}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setWallMonth((m) => (m === 12 ? 1 : m + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-input bg-card text-foreground transition hover:bg-muted cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={wallSearch}
              onChange={(e) => setWallSearch(e.target.value)}
              placeholder="Filter by name or team..."
              aria-label="Filter birthday wall by name or team"
              className="rounded-full border border-input bg-card py-1.5 pr-4 pl-8 text-xs text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add birthday
          </button>
        </div>
      </div>

      {wallPeople.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/70 p-10 text-center">
          <p className="text-sm text-muted-foreground">
            No birthdays found in {FULL_MONTHS[wallMonth - 1]}
            {wallSearch ? ` matching "${wallSearch}"` : ''}.
          </p>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wallPeople.map((person) => {
            const count = memoryNotes.filter(
              (n) =>
                n.recipient_name.trim().toLowerCase() ===
                person.name.trim().toLowerCase(),
            ).length
            return (
              <TeammateCard
                key={person.id}
                person={person}
                variant="wall"
                isToday={
                  daysUntil(person.birth_month, person.birth_day, today) === 0
                }
                wishCount={count}
                onViewWishes={setSelectedPerson}
              />
            )
          })}
        </div>
      )}

      <AddBirthdayModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        defaultMonth={wallMonth}
      />

      <TeammateWishesModal
        person={selectedPerson}
        wishes={
          selectedPerson
            ? memoryNotes.filter(
                (n) =>
                  n.recipient_name.trim().toLowerCase() ===
                  selectedPerson.name.trim().toLowerCase(),
              )
            : []
        }
        onClose={() => setSelectedPerson(null)}
      />
    </section>
  )
}
