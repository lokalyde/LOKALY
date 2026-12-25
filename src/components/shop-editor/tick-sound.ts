'use client'

/**
 * A fine, quiet click like a turning wheel – made in the browser (Web Audio), no sound file.
 * Browsers only allow sound after a tap or click, so call `primeTick()` inside such a handler
 * (e.g. the click that opens the window); scrolling alone does not unlock sound.
 */
let context: AudioContext | null = null
let noise: AudioBuffer | null = null

function audio() {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!context) {
    context = new Ctor()
    // 12 ms of noise that dies away quickly: the "tick" of a detent
    const length = Math.round(context.sampleRate * 0.012)
    noise = context.createBuffer(1, length, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4)
  }
  return context
}

/** Unlocks sound; call from a click or tap. */
export function primeTick() {
  const ctx = audio()
  if (ctx?.state === 'suspended') void ctx.resume()
}

/** Plays one quiet click. Silent if sound is not available or not yet unlocked. */
export function playTick() {
  const ctx = audio()
  if (!ctx || !noise || ctx.state !== 'running') return
  const source = ctx.createBufferSource()
  source.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 3200
  filter.Q.value = 1.2
  const gain = ctx.createGain()
  gain.gain.value = 0.35
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
}
