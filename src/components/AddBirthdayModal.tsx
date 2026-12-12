import { useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { popConfetti } from '@/lib/confetti'
import { FULL_MONTHS, getDaysInMonth } from '@/lib/birthdays'
import { uploadCelebrationImage } from '@/lib/uploadImage'

interface AddBirthdayModalProps {
  open: boolean
  onClose: () => void
  defaultMonth?: number
}

export function AddBirthdayModal({
  open,
  onClose,
  defaultMonth = new Date().getMonth() + 1,
}: AddBirthdayModalProps) {
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [team, setTeam] = useState('')
  const [month, setMonth] = useState(defaultMonth)
  const [day, setDay] = useState(1)
  const [joinedSince, setJoinedSince] = useState('')
  const [wishNote, setWishNote] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const maxDay = getDaysInMonth(month)

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('birthdays').insert({
        name: name.trim(),
        team: team.trim(),
        birth_month: month,
        birth_day: Math.min(day, maxDay),
        joined_since: joinedSince.trim(),
        wish_note: wishNote.trim(),
        photo_url: photoUrl,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['birthdays'] })
      setName('')
      setTeam('')
      setJoinedSince('')
      setWishNote('')
      setPhotoUrl('')
      setErrorMsg('')
      void popConfetti(0.65)
      onClose()
    },
    onError: (err: Error) => {
      setErrorMsg(err.message || 'Could not save teammate.')
    },
  })

  if (!open || typeof document === 'undefined') return null

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    setIsUploadingPhoto(true)
    setErrorMsg('')
    try {
      const url = await uploadCelebrationImage(file, 'avatars')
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
    if (!name.trim()) {
      setErrorMsg('Please enter a name.')
      return
    }
    addMutation.mutate()
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2 text-sm text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-ring'

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-birthday-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-[#faf7f2] p-6 shadow-xl animate-note-pop">
        <div className="flex items-center justify-between">
          <h2
            id="add-birthday-modal-title"
            className="font-display text-2xl font-semibold text-foreground"
          >
            Add to Celebration Board
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Name *
            <input
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Diya Patel"
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Team / Circle
            <input
              maxLength={60}
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              placeholder="e.g. Tech & Product, Programs, AI Labs"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Month
              <select
                value={month}
                onChange={(e) => {
                  const m = Number(e.target.value)
                  setMonth(m)
                  const nextMax = getDaysInMonth(m)
                  if (day > nextMax) setDay(nextMax)
                }}
                className={inputClass}
              >
                {FULL_MONTHS.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Day
              <select
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className={inputClass}
              >
                {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Part of Sama Digital Foundation since
            <input
              maxLength={40}
              value={joinedSince}
              onChange={(e) => setJoinedSince(e.target.value)}
              placeholder="e.g. July 2024"
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Favourite treat (optional)
            <input
              maxLength={120}
              value={wishNote}
              onChange={(e) => setWishNote(e.target.value)}
              placeholder="e.g. Filter coffee & mango cheesecake"
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Photo (optional)
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="mt-1.5 block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border file:border-input file:bg-white file:px-3 file:py-1 file:text-xs file:font-medium file:text-foreground hover:file:bg-muted"
            />
          </label>

          {errorMsg && (
            <p className="text-xs font-medium text-destructive">{errorMsg}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addMutation.isPending || isUploadingPhoto}
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {isUploadingPhoto
                ? 'Uploading photo…'
                : addMutation.isPending
                  ? 'Saving…'
                  : 'Add to board'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
