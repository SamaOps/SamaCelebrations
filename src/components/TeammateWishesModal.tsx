import { useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { Heart, Sparkles, X } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import {
  FULL_MONTHS,
  type Birthday,
  type MemoryNote,
  getInitials,
  getPastelTileClass,
} from '@/lib/birthdays'
import { popConfetti } from '@/lib/confetti'
import { draftBirthdayGreeting } from '@/lib/greetings.functions'

interface TeammateWishesModalProps {
  person: Birthday | null
  wishes: MemoryNote[]
  onClose: () => void
}

const CARD_ACCENTS = [
  'bg-[#f5ece6] border-[#ead7cc]',
  'bg-[#e9f0e8] border-[#d5e2d3]',
  'bg-[#f4e7ea] border-[#e8d2d7]',
  'bg-[#f5eedc] border-[#e8dcc0]',
]

export function TeammateWishesModal({
  person,
  wishes,
  onClose,
}: TeammateWishesModalProps) {
  const qc = useQueryClient()
  const draftGreeting = useServerFn(draftBirthdayGreeting)

  const [showComposer, setShowComposer] = useState(false)
  const [message, setMessage] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [isDrafting, setIsDrafting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const addWishMutation = useMutation({
    mutationFn: async () => {
      if (!person) return
      const { error } = await supabase.from('memory_notes').insert({
        recipient_name: person.name,
        category: 'Birthday Wishes',
        message: message.trim(),
        photo_url: '',
        author_name: isAnonymous ? '' : authorName.trim(),
        is_anonymous: isAnonymous,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: async () => {
      setMessage('')
      setAuthorName('')
      setIsAnonymous(false)
      setShowComposer(false)
      setErrorMsg('')
      void popConfetti(0.6)
      await qc.invalidateQueries({ queryKey: ['memory_notes'] })
    },
    onError: (err: Error) => {
      setErrorMsg(err.message || 'Could not save your wish.')
    },
  })

  if (!person || typeof document === 'undefined') return null

  const handleAiDraft = async () => {
    setIsDrafting(true)
    setErrorMsg('')
    try {
      const res = await draftGreeting({
        data: {
          name: person.name,
          team: person.team,
          wishNote: person.wish_note,
        },
      })
      setMessage(res.greeting)
    } catch {
      setErrorMsg('Could not draft a wish right now.')
    } finally {
      setIsDrafting(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (!message.trim()) {
      setErrorMsg('Please write a wish first.')
      return
    }
    addWishMutation.mutate()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishes-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-[#faf7f2] shadow-2xl animate-note-pop">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border bg-[#f5f0e8] px-6 py-5">
          <div className="flex items-center gap-4">
            {person.photo_url ? (
              <img
                src={person.photo_url}
                alt={person.name}
                className="h-14 w-14 rounded-2xl object-cover"
              />
            ) : (
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl font-display text-xl font-medium ${getPastelTileClass(person.name)}`}
              >
                {getInitials(person.name)}
              </div>
            )}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                {person.birth_day} {FULL_MONTHS[person.birth_month - 1]}
              </p>
              <h2
                id="wishes-modal-title"
                className="font-display text-2xl font-normal text-foreground"
              >
                Wishes for {person.name} ♡
              </h2>
              <p className="text-xs text-muted-foreground">
                {wishes.length}{' '}
                {wishes.length === 1 ? 'note & wish' : 'notes & wishes'} from
                the Sama team
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishes"
            className="rounded-full p-2 text-muted-foreground hover:bg-white/70 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Wishes Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {/* Quick Write Wish Toggle */}
          {!showComposer ? (
            <div className="flex items-center justify-between rounded-2xl border border-dashed border-primary/35 bg-white/70 px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Want to add your birthday wish for {person.name}?
              </p>
              <button
                type="button"
                onClick={() => setShowComposer(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 cursor-pointer"
              >
                <Heart className="h-3 w-3" aria-hidden="true" />
                Write a wish
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-border bg-[#f4efe7] p-4 space-y-3 animate-note-pop"
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-base font-medium text-foreground">
                  Write a wish for {person.name}
                </p>
                <button
                  type="button"
                  onClick={handleAiDraft}
                  disabled={isDrafting}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-secondary disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {isDrafting ? 'Writing…' : 'Draft wish'}
                </button>
              </div>

              <textarea
                rows={3}
                required
                placeholder={`Write something warm for ${person.name}...`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-foreground outline-hidden focus:border-primary"
              />

              <div className="flex flex-wrap items-center gap-3">
                <input
                  placeholder="Your name"
                  disabled={isAnonymous}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="flex-1 min-w-[160px] rounded-xl border border-input bg-white px-3.5 py-2 text-sm text-foreground outline-hidden focus:border-primary disabled:opacity-50"
                />
                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-input accent-primary"
                  />
                  Don&apos;t show my name
                </label>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-destructive">
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={addWishMutation.isPending}
                  className="rounded-full bg-primary px-5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {addWishMutation.isPending ? 'Saving…' : 'Send wish ♡'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowComposer(false)}
                  className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Wishes Cards */}
          {wishes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white/70 p-10 text-center">
              <p className="font-display text-lg text-foreground">
                No wishes for {person.name} yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Be the first one to leave a warm birthday note!
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {wishes.map((wish, idx) => (
                <article
                  key={wish.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 shadow-xs ${CARD_ACCENTS[idx % CARD_ACCENTS.length]}`}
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
      </div>
    </div>,
    document.body,
  )
}
