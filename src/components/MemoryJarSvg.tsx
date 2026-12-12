const NOTE_FILLS = ['#efd1c6', '#d6e3d4', '#e4dbea', '#f2ead9']

export function MemoryJarSvg({ count }: { count: number }) {
  const visibleCount = count === 0 ? 0 : Math.min(count, 18)

  const slots = Array.from({ length: visibleCount }, (_, i) => {
    const row = Math.floor(i / 3)
    const col = i % 3
    const x = 44 + col * 36 + (row % 2 === 0 ? 0 : 4)
    const y = 212 - row * 22
    const rotate = ((i * 19) % 24) - 12
    const fill = NOTE_FILLS[i % NOTE_FILLS.length]
    return { x, y, rotate, fill, key: i }
  })

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 200 265"
        className="h-60 w-48 drop-shadow-xs transition-transform duration-300 hover:scale-[1.02]"
        aria-hidden="true"
      >
        {/* Jar Lid */}
        <rect
          x="58"
          y="16"
          width="84"
          height="18"
          rx="6"
          fill="#b7836e"
          stroke="#9e6d59"
          strokeWidth="1.5"
        />
        <rect
          x="66"
          y="34"
          width="68"
          height="8"
          rx="2"
          fill="#d9cec2"
        />

        {/* Glass Body */}
        <path
          d="M 52 44 C 36 48 28 62 28 80 L 28 220 C 28 238 42 250 60 250 L 140 250 C 158 250 172 238 172 220 L 172 80 C 172 62 164 48 148 44 Z"
          fill="#f6f3ee"
          stroke="#dcd3c8"
          strokeWidth="2.5"
        />

        {/* Folded Paper Notes Inside */}
        {slots.map((s) => (
          <g
            key={s.key}
            transform={`translate(${s.x}, ${s.y}) rotate(${s.rotate})`}
          >
            <rect
              x="-16"
              y="-9"
              width="32"
              height="18"
              rx="3"
              fill={s.fill}
              stroke="#d4cbc0"
              strokeWidth="0.9"
            />
          </g>
        ))}

        {/* Subtle Glass Highlight */}
        <path
          d="M 42 74 L 42 216"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      <p className="mt-2 font-display text-sm italic text-foreground">
        {count} {count === 1 ? 'note' : 'notes'} inside
      </p>
    </div>
  )
}
