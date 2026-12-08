import type { CSSProperties } from 'react'
import './backdrop.css'

export type LanternBloom = { id: number; x: number; y: number }

const lanterns = [
  [6, 72, 26, 18, 4], [13, 44, 12, 24, 13], [17, 86, 34, 26, 23],
  [25, 64, 18, 22, 8], [77, 79, 24, 25, 20], [85, 37, 14, 19, 11],
  [88, 67, 32, 28, 16], [96, 89, 18, 23, 2],
  [3, 52, 14, 21, 15], [21, 74, 21, 25, 10],
  [80, 57, 16, 22, 6], [92, 50, 22, 26, 19],
]

export default function ChristmasBackdrop({ blooms, clearBloom }: {
  blooms: LanternBloom[]
  clearBloom: (id: number) => void
}) {
  return <div className="christmas-backdrop" aria-hidden="true">
    {lanterns.map(([x, y, size, seconds, delay]) => {
      const style = {
        left: `${x}%`, top: `${y}%`, width: size,
        '--lantern-duration': `${seconds}s`, '--lantern-delay': `-${delay}s`,
      } as CSSProperties
      return <span className="christmas-lantern" style={style} key={x} />
    })}
    {blooms.map(bloom => <span className="christmas-lantern-bloom" key={bloom.id}
      style={{ left: bloom.x, top: bloom.y }} onAnimationEnd={() => clearBloom(bloom.id)} />)}
  </div>
}
