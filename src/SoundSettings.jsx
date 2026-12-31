import { useState } from 'react'
import { getSound, setSound, play } from './sound'
export default function SoundSettings() {
  const [s, set] = useState(getSound)
  const save = next => { set(next); setSound(next) }
  return <section className="sound-settings">
    <label><input type="checkbox" checked={s.on} onChange={e => { save({ ...s, on: e.target.checked }); play('success') }}/> Sound effects</label>
    <label>Volume <input type="range" min="0" max="1" step="0.1" value={s.volume} disabled={!s.on} onChange={e => save({ ...s, volume: +e.target.value })} onPointerUp={() => play('add')}/></label>
  </section>
}
