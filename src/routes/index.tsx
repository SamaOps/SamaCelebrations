import { useEffect, useMemo, useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { AddBirthdayModal } from '@/components/AddBirthdayModal'
import { MemoryJarWidget } from '@/components/MemoryJarWidget'
import { TeammateCard } from '@/components/TeammateCard'
import { TeammateWishesModal } from '@/components/TeammateWishesModal'
import { FULL_MONTHS, type Birthday, daysUntil } from '@/lib/birthdays'
import {
  playHappyBirthdaySong,
  popGoldenConfettiShower,
} from '@/lib/confetti'
import {
  birthdaysQuery,
  celebrationsQuery,
  memoryNotesQuery,
  themeCardBg,
} from '@/lib/queries'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ title: "This Month's Board — Sama Digital Foundation" }],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(birthdaysQuery),
      context.queryClient.ensureQueryData(memoryNotesQuery),
      context.queryClient.ensureQueryData(celebrationsQuery),
    ])
  },
  component: ThisMonthPage,
})

function ThisMonthPage() {
  const { data: birthdays } = useSuspenseQuery(birthdaysQuery)
  const { data: memoryNotes } = useSuspenseQuery(memoryNotesQuery)
  const { data: celebrations } = useSuspenseQuery(celebrationsQuery)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedPerson, setSelectedPerson] = useState<Birthday | null>(null)

  const today = useMemo(() => new Date(), [])
  const currentMonth = today.getMonth() + 1
  const currentYear = today.getFullYear()

  const thisMonthPeople = useMemo(
    () =>
      birthdays
        .filter((b) => b.birth_month === currentMonth)
        .sort((a, b) => a.birth_day - b.birth_day),
    [birthdays, currentMonth],
  )

  const todaysCelebrants = useMemo(
    () =>
      thisMonthPeople.filter(
        (b) => daysUntil(b.birth_month, b.birth_day, today) === 0,
      ),
    [thisMonthPeople, today],
  )

  useEffect(() => {
    if (todaysCelebrants.length > 0) {
      void popGoldenConfettiShower()
    }
  }, [todaysCelebrants.length])

  const handleSingAndCelebrate = () => {
    playHappyBirthdaySong()
    void popGoldenConfettiShower()
  }

  return (
    <div className="space-y-14">
      {/* This Month's Birthdays */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              {FULL_MONTHS[currentMonth - 1].toUpperCase()} {currentYear}
            </p>
            <h1 className="mt-2 max-w-xl font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
              Let&apos;s celebrate the people who have birthdays this month.
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-input bg-white px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-muted cursor-pointer md:hidden"
          >
            <Plus className="h-3.5 w-3.5 text-primary" />
            Add birthday
          </button>
        </div>

        {todaysCelebrants.length > 0 && (
          <div className="mt-5 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-primary/25 bg-[#f4e4dc] px-4 py-1.5 text-xs font-medium text-foreground">
            <span>
              🎉 Today we&apos;re celebrating{' '}
              <strong>
                {todaysCelebrants.map((p) => p.name).join(' & ')}
              </strong>
              !
            </span>
            <button
              type="button"
              onClick={() => setSelectedPerson(todaysCelebrants[0])}
              className="rounded-full bg-white/90 px-3 py-0.5 text-[11px] font-semibold text-primary transition hover:bg-white cursor-pointer"
            >
              Read wishes ♡
            </button>
          </div>
        )}

        {thisMonthPeople.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/70 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No birthdays listed for {FULL_MONTHS[currentMonth - 1]} yet.
            </p>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="mt-4 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground cursor-pointer"
            >
              + Add a teammate
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {thisMonthPeople.map((person) => {
              const count = memoryNotes.filter(
                (n) =>
                  n.recipient_name.trim().toLowerCase() ===
                  person.name.trim().toLowerCase(),
              ).length
              return (
                <TeammateCard
                  key={person.id}
                  person={person}
                  variant="this-month"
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

        {/* Happy Birthday Sing-Along & Confetti Trigger */}
        <div className="mt-10 flex flex-col items-center text-center">
          <button
            type="button"
            onClick={handleSingAndCelebrate}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-soft transition hover:opacity-90 active:scale-[0.98] cursor-pointer"
          >
            ♪ Happy birthday to you ♪
          </button>
          <p className="mt-2 text-xs text-muted-foreground">
            Turn your sound on and press together on the call.
          </p>
        </div>
      </section>

      {/* Let's wish them ♡ (Embedded Memory Jar) */}
      <section className="rounded-3xl bg-[#efe4e6]/85 p-6 sm:p-10">
        <h2 className="font-display text-2xl font-normal text-foreground sm:text-3xl">
          Let&apos;s wish them ♡
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Have a memory, a picture together or a special note? Put it all
          together in the jar.
        </p>

        <div className="mt-6">
          <MemoryJarWidget birthdays={birthdays} notes={memoryNotes} />
        </div>
      </section>

      {/* Worth Celebrating */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-normal text-foreground">
            Worth celebrating
          </h2>
          <Link
            to="/celebrations"
            className="text-xs font-semibold text-primary hover:opacity-80"
          >
            View all →
          </Link>
        </div>

        {celebrations.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-border bg-card/70 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No team celebrations shared yet.
            </p>
            <Link
              to="/celebrations"
              className="mt-3 inline-block text-xs font-semibold text-primary hover:opacity-80"
            >
              + Share a celebration →
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {celebrations.slice(0, 2).map((item) => (
              <article
                key={item.id}
                className={`rounded-2xl p-6 transition hover:shadow-soft ${themeCardBg(item.theme_color)}`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {item.celebration_date}
                </p>
                <h3 className="mt-2 font-display text-xl font-medium leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground/80">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Editorial Quote Footer */}
      <footer className="border-t border-border/70 pt-10 pb-4 text-center">
        <img
          src="/sama-icon.png"
          alt="Sama emblem"
          className="mx-auto mb-3 h-8 w-8 object-contain opacity-80 mix-blend-multiply"
        />
        <p className="font-display text-2xl italic text-foreground sm:text-3xl">
          &ldquo;The little things make us, us.&rdquo;
        </p>
        <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
          — SAMA DIGITAL FOUNDATION · PEOPLE &amp; CULTURE
        </p>
      </footer>

      <AddBirthdayModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        defaultMonth={currentMonth}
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
    </div>
  )
}
