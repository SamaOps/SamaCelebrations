export async function popConfetti(y = 0.65) {
  if (typeof window === 'undefined') return
  try {
    const { default: confetti } = await import('canvas-confetti')
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y },
      colors: ['#d4a359', '#e2b87d', '#a96d57', '#f2dfd8'],
    })
  } catch {
    // Progressive enhancement
  }
}

export async function popGoldenConfettiShower() {
  if (typeof window === 'undefined') return
  try {
    const { default: confetti } = await import('canvas-confetti')
    const colors = ['#d4a359', '#c4903f', '#e7c98b', '#a96d57', '#f5e1a4']
    const end = Date.now() + 2400

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 65,
        origin: { x: 0, y: 0.3 },
        colors,
      })
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 65,
        origin: { x: 1, y: 0.3 },
        colors,
      })
      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }
    frame()
  } catch {
    // Progressive enhancement
  }
}

/**
 * Plays a warm music-box "Happy Birthday to You" melody using Web Audio API.
 */
export function playHappyBirthdaySong() {
  if (typeof window === 'undefined') return
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AudioCtx) return

  const ctx = new AudioCtx()
  const now = ctx.currentTime + 0.05

  // Notes in Hz (C4 major: G4=392, A4=440, B4=493.88, C5=523.25, D5=587.33, E5=659.25, F5=698.46, G5=783.99)
  const melody: Array<[number, number, number]> = [
    // Happy birth-day to you
    [392.0, 0.0, 0.25],
    [392.0, 0.28, 0.18],
    [440.0, 0.5, 0.42],
    [392.0, 0.96, 0.42],
    [523.25, 1.42, 0.42],
    [493.88, 1.88, 0.78],
    // Happy birth-day to you
    [392.0, 2.8, 0.25],
    [392.0, 3.08, 0.18],
    [440.0, 3.3, 0.42],
    [392.0, 3.76, 0.42],
    [587.33, 4.22, 0.42],
    [523.25, 4.68, 0.78],
    // Happy birth-day dear teammate
    [392.0, 5.6, 0.25],
    [392.0, 5.88, 0.18],
    [783.99, 6.1, 0.42],
    [659.25, 6.56, 0.42],
    [523.25, 7.02, 0.42],
    [493.88, 7.48, 0.42],
    [440.0, 7.94, 0.65],
    // Happy birth-day to you
    [698.46, 8.75, 0.25],
    [698.46, 9.03, 0.18],
    [659.25, 9.25, 0.42],
    [523.25, 9.71, 0.42],
    [587.33, 10.17, 0.42],
    [523.25, 10.63, 0.9],
  ]

  for (const [freq, offset, dur] of melody) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now + offset)

    gain.gain.setValueAtTime(0.001, now + offset)
    gain.gain.exponentialRampToValueAtTime(0.16, now + offset + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + offset)
    osc.stop(now + offset + dur + 0.02)
  }
}
