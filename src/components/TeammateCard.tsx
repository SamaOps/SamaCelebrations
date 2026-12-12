import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Cake, Camera, Loader2 } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { uploadCelebrationImage } from '@/lib/uploadImage'
import {
  type Birthday,
  FULL_MONTHS,
  MONTHS,
  getInitials,
  getPastelTileClass,
} from '@/lib/birthdays'

interface TeammateCardProps {
  person: Birthday
  variant: 'this-month' | 'wall'
  isToday?: boolean
  wishCount?: number
  onViewWishes?: (person: Birthday) => void
}

export function TeammateCard({
  person,
  variant,
  isToday = false,
  wishCount = 0,
  onViewWishes,
}: TeammateCardProps) {
  const qc = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  const photoMutation = useMutation({
    mutationFn: async (photoUrl: string) => {
      const { error } = await supabase
        .from('birthdays')
        .update({ photo_url: photoUrl })
        .eq('id', person.id)
      if (error) throw new Error(error.message)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['birthdays'] })
    },
  })

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return
    setIsUploading(true)
    try {
      const publicUrl = await uploadCelebrationImage(file, 'avatars')
      await photoMutation.mutateAsync(publicUrl)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <article
      className={[
        'group flex flex-col rounded-2xl border bg-card p-3.5 transition-all duration-200 hover:shadow-soft',
        isToday ? 'border-primary/60 ring-2 ring-primary/25' : 'border-border',
      ].join(' ')}
    >
      {/* Square Photo or Pastel Initials Tile */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl">
        {person.photo_url ? (
          <img
            src={person.photo_url}
            alt={person.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center font-display text-3xl font-medium ${getPastelTileClass(person.name)}`}
          >
            {getInitials(person.name)}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
        />
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          title="Upload or change photo"
          aria-label={`Upload photo for ${person.name}`}
          className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-foreground shadow-xs backdrop-blur-xs transition hover:bg-white disabled:opacity-70 cursor-pointer"
        >
          {isUploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {isToday && (
          <span className="absolute top-2 left-2 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
            Today! 🎉
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-semibold leading-snug text-foreground">
              {person.name}
            </h3>
            {variant === 'wall' && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f5e7df] px-2 py-0.5 text-[11px] font-semibold text-[#8c523c]">
                <Cake className="h-3 w-3" aria-hidden="true" />
                {person.birth_day} {MONTHS[person.birth_month - 1]}
              </span>
            )}
          </div>

          <p className="mt-0.5 text-xs text-muted-foreground">
            {person.team || 'Sama Digital Foundation'}
          </p>

          {variant === 'this-month' && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {person.birth_day} {FULL_MONTHS[person.birth_month - 1]}
            </p>
          )}
        </div>

        <div className="mt-3 pt-1">
          {person.joined_since && (
            <p className="text-[11px] leading-relaxed text-muted-foreground/85">
              Part of Sama Digital Foundation since {person.joined_since}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/memory-jar"
              search={{ for: person.name }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition hover:opacity-80"
            >
              Leave a wish →
            </Link>

            {onViewWishes && (
              <button
                type="button"
                onClick={() => onViewWishes(person)}
                className="inline-flex items-center gap-1 rounded-full bg-[#f5ece6] px-2.5 py-0.5 text-[11px] font-semibold text-primary transition hover:bg-[#ecddd4] cursor-pointer"
              >
                {wishCount > 0 ? `💌 ${wishCount} ${wishCount === 1 ? 'wish' : 'wishes'}` : 'Read wishes'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
