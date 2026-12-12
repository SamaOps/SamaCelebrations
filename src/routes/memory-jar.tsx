import { useMemo, useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Heart } from 'lucide-react'
import { MemoryJarWidget } from '@/components/MemoryJarWidget'
import { birthdaysQuery, memoryNotesQuery } from '@/lib/queries'

export const Route = createFileRoute('/memory-jar')({
  validateSearch: (search: Record<string, unknown>) => ({
    for: typeof search.for === 'string' ? search.for : '',
  }),
  head: () => ({
    meta: [{ title: 'Memory Jar — Sama Digital Foundation' }],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(memoryNotesQuery),
      context.queryClient.ensureQueryData(birthdaysQuery),
    ])
  },
  component: MemoryJarPage,
})

const CARD_ACCENTS = [
  'bg-[#f5ece6] border-[#ead7cc]',
  'bg-[#e9f0e8] border-[#d5e2d3]',
  'bg-[#f4e7ea] border-[#e8d2d7]',
  'bg-[#f5eedc] border-[#e8dcc0]',
]

function MemoryJarPage() {
  const { for: recipientParam } = Route.useSearch()
  const { data: notes } = useSuspenseQuery(memoryNotesQuery)
  const { data: birthdays } = useSuspenseQuery(birthdaysQuery)

  const [selectedTeammate, setSelectedTeammate] = useState(recipientParam)

  const sortedTeammates = useMemo(
    () => [...birthdays].sort((a, b) => a.name.localeCompare(b.name)),
    [birthdays],
  )

  const teammateWishes = useMemo(() => {
    if (!selectedTeammate.trim()) return []
    const target = selectedTeammate.trim().toLowerCase()
    return notes.filter((n) => n.recipient_name.trim().toLowerCase() === target)
  }, [notes, selectedTeammate])

  return (
    <section className="max-w-3xl space-y-12">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
          MEMORY JAR
        </p>
        <h1 className="mt-2 max-w-lg font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
          Some moments are too special to leave unshared.
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A wish, a memory, a picture together — drop it in, or pick one out to
          read.
        </p>

        <div className="mt-10">
          <MemoryJarWidget
            birthdays={birthdays}
            notes={notes}
            initialRecipient={recipientParam}
          />
        </div>
      </div>

      {/* Dedicated Teammate Wishes Lookup */}
      <div className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-medium text-foreground">
              <Heart className="h-4 w-4 text-primary" aria-hidden="true" />
              See wishes for someone
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select a teammate&apos;s name to read all wishes written for them.
            </p>
          </div>

          <select
            aria-label="Select a teammate to view their wishes"
            value={selectedTeammate}
            onChange={(e) => setSelectedTeammate(e.target.value)}
            className="rounded-full border border-input bg-white px-4 py-2 text-xs font-medium text-foreground outline-hidden focus:border-primary"
          >
            <option value="">Choose a teammate…</option>
            {sortedTeammates.map((person) => {
              const count = notes.filter(
                (n) =>
                  n.recipient_name.trim().toLowerCase() ===
                  person.name.trim().toLowerCase(),
              ).length
              return (
                <option key={person.id} value={person.name}>
                  {person.name} ({count})
                </option>
              )
            })}
          </select>
        </div>

        {selectedTeammate && (
          <div className="mt-6">
            {teammateWishes.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border bg-background/60 p-6 text-center text-xs text-muted-foreground">
                No wishes for {selectedTeammate} yet — click &ldquo;+ Drop a
                note&rdquo; above to be the first!
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {teammateWishes.map((wish, idx) => (
                  <article
                    key={wish.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 ${CARD_ACCENTS[idx % CARD_ACCENTS.length]}`}
                  >
                    <div>
                      <span className="inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        {wish.category}
                      </span>
                      <p className="mt-2.5 font-display text-[15px] leading-relaxed text-foreground">
                        &ldquo;{wish.message}&rdquo;
                      </p>
                      {wish.photo_url && (
                        <img
                          src={wish.photo_url}
                          alt="Shared memory"
                          className="mt-3 max-h-40 w-full rounded-xl object-cover"
                        />
                      )}
                    </div>
                    <p className="mt-3 text-xs font-medium text-muted-foreground">
                      —{' '}
                      {wish.is_anonymous || !wish.author_name
                        ? 'A Sama teammate'
                        : wish.author_name}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
