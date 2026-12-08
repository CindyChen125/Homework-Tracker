import { lazy, Suspense, useRef, useState, type PointerEvent } from 'react'
import { Wordmark } from '../components/ui'
import { store, type Account } from '../lib/store'
import ChristmasBackdrop, { type LanternBloom } from '../christmas/ChristmasBackdrop'
import '../christmas/scene.css'

const Christmas = lazy(() => import('../christmas/Christmas'))

function moveGlow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const scene = event.currentTarget
  const { left, top, width, height } = scene.getBoundingClientRect()
  if (!width || !height) return
  const x = (event.clientX - left) / width - 0.5
  const y = (event.clientY - top) / height - 0.5
  scene.style.setProperty('--christmas-glow-x', `${Math.round(x * 64)}px`)
  scene.style.setProperty('--christmas-glow-y', `${Math.round(y * 48)}px`)
}

function resetGlow(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--christmas-glow-x')
  event.currentTarget.style.removeProperty('--christmas-glow-y')
}

export default function Home({ user }: { user: Account }) {
  const [blooms, setBlooms] = useState<LanternBloom[]>([])
  const nextBloomId = useRef(0)

  function lightLantern(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('a, button, select, label, dialog')) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { left, top } = event.currentTarget.getBoundingClientRect()
    const bloom = { id: nextBloomId.current++, x: event.clientX - left, y: event.clientY - top }
    setBlooms(current => [...current, bloom])
  }

  function clearBloom(id: number) {
    setBlooms(current => current.filter(bloom => bloom.id !== id))
  }

  return <main className="christmas-home" aria-label="Home" onPointerMove={moveGlow} onPointerLeave={resetGlow}
    onPointerDown={lightLantern}>
    <ChristmasBackdrop blooms={blooms} clearBloom={clearBloom} />
    <Suspense fallback={<div className="christmas-loading">
      <Wordmark subtitle="" />
      <p role="status">Loading the Christmas scene…</p>
      <a className="btn-primary" href="#/today">Go to Today</a>
    </div>}>
      <Christmas events={store.christmas} admin={user.role === 'admin'} />
    </Suspense>
  </main>
}
