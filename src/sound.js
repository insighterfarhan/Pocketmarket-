const KEY = 'pm-sound'
let ctx
export const getSound = () => { try { return { on: false, volume: 0.4, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return { on: false, volume: 0.4 } } }
export const setSound = s => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }
const tones = { add: [520, 780], remove: [420, 300], wish: [660, 990], success: [520, 660, 880] }
export function play(name) {
  const { on, volume } = getSound()
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!on || !volume || !Ctx || navigator.userActivation?.hasBeenActive === false) return
  ctx ||= new Ctx(); ctx.resume()
  tones[name]?.forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.08
    o.frequency.value = f
    g.gain.setValueAtTime(volume * 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.13)
  })
}
