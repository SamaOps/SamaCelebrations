import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { Sparkles, X } from 'lucide-react'
import { MemoryJarSvg } from '@/components/MemoryJarSvg'
import { supabase } from '@/integrations/supabase/client'
import {
  MEMORY_CATEGORIES,
  type Birthday,
  type MemoryNote,
} from '@/lib/birthdays'
import { popConfetti } from '@/lib/confetti'
import { draftBirthdayGreeting } from '@/lib/greetings.functions'
import { uploadCelebrationImage } from '@/lib/uploadImage'

interface MemoryJarWidgetProps {
  birthdays: Birthday[]
  notes: MemoryNote[]
  initialRecipient?: string
  defaultFormOpen?: boolean
}

export function MemoryJarWidget({
  birthdays,
  notes,
  initialRecipient = '',
  defaultFormOpen = false,
}: MemoryJarWidgetProps) {
  const qc = useQueryClient()
  const draftGreeting = useServerFn(draftBirthdayGreeting)

  const [showDropForm, setShowDropForm] = useState(
    defaultFormOpen || Boolean(initialRecipient),
  )
  const [recipientName, setRecipientName] = useState(initialRecipient)
  const [category, setCategory] = useState<string>(
    initialRecipient ? 'Birthday Wishes' : 'Little Memories',
  )
  const [message, setMessage] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [photoUrl, setPhotoUrl] = useState('')
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [isDrafting, setIsDrafting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [activeNote, setActiveNote] = useState<MemoryNote | null>(null)
  const [justDropped, setJustDropped] = useState(false)

  useEffect(() => {
    if (initialRecipient) {
      setRecipientName(initialRecipient)
      setCategory('Birthday Wishes')
      setShowDropForm(true)
    }
  }, [initialRecipient])

  const dropMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from('memory_notes')
        .insert({
          recipient_name: recipientName.trim(),
          category,
          message: message.trim(),
          photo_url: photoUrl,
          author_name: isAnonymous ? '' : authorName.trim(),
          is_anonymous: isAnonymous,
        })
        .select(
          'id,recipient_name,category,message,photo_url,author_name,is_anonymous,created_at',
        )
        .single()
      if (error) throw new Error(error.message)
      return data as MemoryNote
    },
    onSuccess: async (savedNote) => {
      setMessage('')
      setAuthorName('')
      setPhotoUrl('')
      setIsAnonymous(false)
      setShowDropForm(false)
      setErrorMsg('')
      setJustDropped(true)
      setActiveNote(savedNote)
      void popConfetti(0.65)
      await qc.invalidateQueries({ queryKey: ['memory_notes'] })
    },
    onError: (err: Error) => {
      setErrorMsg(err.message || 'Could not drop note into the jar.')
    },
  })

  const handleAiDraft = async () => {
    const targetName = recipientName.trim() || 'Teammate'
    const matched = birthdays.find(
      (b) => b.name.toLowerCase() === targetName.toLowerCase(),
    )
    setIsDrafting(true)
    setErrorMsg('')
    try {
      const res = await draftGreeting({
        data: {
          name: targetName,
          team: matched?.team ?? '',
          wishNote: matched?.wish_note ?? '',
        },
      })
      setMessage(res.greeting)
    } catch {
      setErrorMsg('Could not draft a wish right now.')
    } finally {
      setIsDrafting(false)
    }
  }

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return
    setIsUploadingPhoto(true)
    setErrorMsg('')
    try {
      const url = await uploadCelebrationImage(file, 'memories')
      setPhotoUrl(url)
    } catch {
      setErrorMsg('Could not process photo. Please try another image.')
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (!message.trim()) {
      setErrorMsg('Please write a note or wish before dropping it in.')
      return
    }
    dropMutation.mutate()
  }

  const handlePickRandom = () => {
    if (notes.length === 0) return
    const pool =
      notes.length > 1 && activeNote
        ? notes.filter((n) => n.id !== activeNote.id)
        : notes
    const next = pool[Math.floor(Math.random() * pool.length)] ?? null
    setJustDropped(false)
    setActiveNote(next)
    setShowDropForm(false)
  }

  return (
    <div className="grid items-center gap-8 md:grid-cols-[240px_minmax(0,1fr)]">
      <div className="flex justify-center">
        <MemoryJarSvg count={notes.length} />
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setShowDropForm(true)
              setJustDropped(false)
            }}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition hover:opacity-90 cursor-pointer"
          >
            + Drop a note
          </button>
          <button
            type="button"
            onClick={handlePickRandom}
            disabled={notes.length === 0}
            className="rounded-full border border-primary/40 bg-white/90 px-5 py-2.5 text-sm font-medium text-primary transition hover:bg-white disabled:opacity-50 cursor-pointer"
          >
            Pick a random note
          </button>
        </div>

        {/* Drop a Note Form */}
        {showDropForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-5 rounded-2xl border border-border bg-[#f6f1e8] p-5 shadow-soft animate-note-pop"
          >
            <h3 className="font-display text-lg font-medium text-foreground">
              A wish, a memory, a photo together…
            </h3>

            <div className="mt-3.5 space-y-3">
              <input
                list="sama-teammates-list"
                placeholder="Who is this for? (optional)"
                aria-label="Who is this note for"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full rounded-xl border border-input bg-white px-4 py-2 text-sm text-foreground outline-hidden focus:border-primary"
              />
              <datalist id="sama-teammates-list">
                {birthdays.map((b) => (
                  <option key={b.id} value={b.name} />
                ))}
              </datalist>

              <select
                aria-label="Note category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-input bg-white px-4 py-2 text-sm text-foreground outline-hidden focus:border-primary"
              >
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Write from the heart, or let AI help you start
                  </span>
                  <button
                    type="button"
                    onClick={handleAiDraft}
                    disabled={isDrafting}
                    className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-primary transition hover:bg-secondary disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {isDrafting ? 'Writing…' : 'Draft wish'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Write your note or wish..."
                  aria-label="Write your note or wish"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-sm text-foreground outline-hidden focus:border-primary"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Add a picture together (optional)
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                  className="mt-1 block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border file:border-input file:bg-white file:px-3 file:py-1 file:text-xs file:font-medium file:text-foreground hover:file:bg-muted"
                />
              </div>

              <input
                placeholder="Your name"
                aria-label="Your name"
                disabled={isAnonymous}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-xl border border-input bg-white px-4 py-2 text-sm text-foreground outline-hidden focus:border-primary disabled:opacity-50"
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

              {errorMsg && (
                <p className="text-xs font-medium text-destructive">
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center gap-4 pt-1">
                <button
                  type="submit"
                  disabled={dropMutation.isPending || isUploadingPhoto}
                  className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {isUploadingPhoto
                    ? 'Uploading photo…'
                    : dropMutation.isPending
                      ? 'Dropping…'
                      : 'Drop it in the jar ♡'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDropForm(false)}
                  className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Revealed Note (after dropping or picking random) */}
        {activeNote && !showDropForm && (
          <div className="mt-5 rounded-2xl border border-primary/25 bg-white p-5 shadow-soft animate-note-pop">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {justDropped && (
                  <span className="rounded-full bg-[#dce7db] px-2.5 py-0.5 text-[11px] font-semibold text-[#2f3e2e]">
                    Dropped in the jar! ♡
                  </span>
                )}
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                  {activeNote.category}
                </span>
                {activeNote.recipient_name && (
                  <span className="text-xs font-medium text-primary">
                    For {activeNote.recipient_name}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                aria-label="Close note"
                className="rounded-full p-1 text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 font-display text-base leading-relaxed text-foreground">
              “{activeNote.message}”
            </p>
            {activeNote.photo_url && (
              <img
                src={activeNote.photo_url}
                alt="Shared memory"
                className="mt-3 max-h-52 rounded-xl object-cover"
              />
            )}
            <p className="mt-2.5 text-xs text-muted-foreground">
              —{' '}
              {activeNote.is_anonymous || !activeNote.author_name
                ? 'Anonymous'
                : activeNote.author_name}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
