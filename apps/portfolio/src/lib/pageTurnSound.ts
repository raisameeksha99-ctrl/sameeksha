/**
 * Synthesizes a tactile paper page-turn sound using the Web Audio API.
 * Uses filtered pink-ish noise + dual-stage envelope to mimic a crisp page flip
 * with zero external audio assets.
 */
let sharedAudioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx()
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {})
  }
  return sharedAudioContext
}

export function playPageTurnSound(direction: 'next' | 'prev' = 'next'): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const duration = 0.24
  const sampleCount = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  // Generate warm pink-weighted noise so paper friction sounds natural rather than harsh
  let b0 = 0
  let b1 = 0
  let b2 = 0
  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99765 * b0 + white * 0.099046
    b1 = 0.963 * b1 + white * 0.2965164
    b2 = 0.57 * b2 + white * 1.0526913
    const pink = (b0 + b1 + b2 + white * 0.1848) * 0.16
    data[i] = pink
  }

  const noiseSource = ctx.createBufferSource()
  noiseSource.buffer = buffer

  // Sweeping bandpass filter simulates paper lifting, sweeping across the spine, and settling
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.setValueAtTime(1.4, now)

  if (direction === 'next') {
    filter.frequency.setValueAtTime(850, now)
    filter.frequency.exponentialRampToValueAtTime(2500, now + 0.09)
    filter.frequency.exponentialRampToValueAtTime(1100, now + duration)
  } else {
    filter.frequency.setValueAtTime(1350, now)
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.08)
    filter.frequency.exponentialRampToValueAtTime(750, now + duration)
  }

  // Two-peak envelope: soft lift + crisp settle
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.22, now + 0.035)
  gain.gain.exponentialRampToValueAtTime(0.09, now + 0.12)
  gain.gain.linearRampToValueAtTime(0.18, now + 0.15)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

  noiseSource.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  noiseSource.start(now)
  noiseSource.stop(now + duration)
}
