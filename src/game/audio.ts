export type SfxName = 'click' | 'event' | 'danger' | 'reward' | 'craft' | 'rest' | 'sleep' | 'error'

let context: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

function ensureContext() {
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function tone(ctx: AudioContext, frequency: number, duration: number, volume: number, type: OscillatorType = 'sine', delay = 0) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  const at = ctx.currentTime + delay
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, at)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(at)
  oscillator.stop(at + duration + 0.03)
}

function noise(ctx: AudioContext, duration: number, volume: number, highpass = 700) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / data.length)
  }
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  filter.type = 'highpass'
  filter.frequency.value = highpass
  gain.gain.setValueAtTime(volume, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  source.buffer = noiseBuffer
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
  source.stop(ctx.currentTime + duration)
}

export function playSfx(name: SfxName, enabled: boolean) {
  if (!enabled) return
  try {
    const ctx = ensureContext()
    if (name === 'click') tone(ctx, 280, 0.045, 0.035, 'sine')
    if (name === 'event') { tone(ctx, 92, 0.5, 0.045, 'sine'); tone(ctx, 138.6, 0.7, 0.025, 'triangle', 0.08) }
    if (name === 'danger') { tone(ctx, 68, 0.65, 0.08, 'sawtooth'); noise(ctx, 0.35, 0.04, 950) }
    if (name === 'reward') { tone(ctx, 392, 0.18, 0.045, 'triangle'); tone(ctx, 523.2, 0.28, 0.05, 'sine', 0.1); tone(ctx, 659.2, 0.4, 0.035, 'sine', 0.2) }
    if (name === 'craft') { tone(ctx, 150, 0.12, 0.04, 'square'); tone(ctx, 205, 0.12, 0.035, 'square', 0.13); noise(ctx, 0.22, 0.025, 1300) }
    if (name === 'rest') { tone(ctx, 130.8, 0.45, 0.025, 'sine'); tone(ctx, 196, 0.55, 0.018, 'sine', 0.16) }
    if (name === 'sleep') { tone(ctx, 82.4, 0.8, 0.04, 'sine'); tone(ctx, 110, 1.1, 0.025, 'sine', 0.2) }
    if (name === 'error') { tone(ctx, 118, 0.18, 0.055, 'square'); tone(ctx, 92, 0.18, 0.045, 'square', 0.18) }
  } catch {
    // Audio is progressive enhancement; the game remains playable without Web Audio.
  }
}
