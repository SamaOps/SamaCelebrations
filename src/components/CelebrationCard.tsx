import type { CelebrationItem } from '@/lib/birthdays'
import { themeCardBg } from '@/lib/queries'

export function CelebrationCard({ item }: { item: CelebrationItem }) {
  const photos =
    item.image_urls && item.image_urls.length > 0
      ? item.image_urls
      : item.image_url
        ? [item.image_url]
        : []

  return (
    <article
      className={`overflow-hidden rounded-2xl transition hover:shadow-soft ${themeCardBg(item.theme_color)}`}
    >
      {/* 1 Photo: Full-bleed top banner */}
      {photos.length === 1 && (
        <div className="h-56 w-full overflow-hidden bg-white/40">
          <img
            src={photos[0]}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* 2 or 3 Photos: Editorial Polaroid Collage */}
      {photos.length >= 2 && (
        <div className="relative flex h-60 w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#faf6ef] to-[#ece7d8] px-4 py-5">
          {/* Subtle decorative wave at bottom */}
          <svg
            viewBox="0 0 400 40"
            preserveAspectRatio="none"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-8 w-full opacity-35"
            aria-hidden="true"
          >
            <path
              d="M0,25 C80,5 160,38 240,18 C310,2 360,28 400,15 L400,40 L0,40 Z"
              fill="#97a97c"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-center">
            {photos.slice(0, 3).map((url, idx) => {
              const transforms =
                photos.length === 2
                  ? ['-rotate-4 -mr-3 translate-y-1', 'rotate-4 -ml-3 -translate-y-1']
                  : [
                      '-rotate-6 -mr-6 translate-y-2',
                      'z-20 -translate-y-1 scale-105',
                      'rotate-6 -ml-6 translate-y-2',
                    ]
              return (
                <div
                  key={`${url}-${idx}`}
                  className={`relative rounded-sm bg-white p-1.5 pb-4 shadow-md transition-transform duration-300 hover:z-30 hover:scale-105 ${transforms[idx]}`}
                >
                  {/* Masking tape strip */}
                  <span
                    className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 -rotate-2 bg-[#9aa878]/75"
                    aria-hidden="true"
                  />
                  <img
                    src={url}
                    alt={`${item.title} photo ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className={`object-cover ${
                      photos.length === 2 ? 'h-40 w-44 sm:w-48' : 'h-36 w-32 sm:w-36'
                    }`}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Card Text Body */}
      <div className="p-6">
        {item.celebration_date && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {item.celebration_date}
          </p>
        )}
        <h3 className="mt-1.5 font-display text-xl font-medium leading-snug text-foreground">
          {item.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">
          {item.description}
        </p>
      </div>
    </article>
  )
}
