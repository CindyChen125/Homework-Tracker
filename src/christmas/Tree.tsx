import { useId } from 'react'
import { designs, type Design, type Ornament, type Package } from './api'

// Positions follow the tree from top to bottom. Slot numbers preserve account links.
const ornamentPositions = [
  { slot: 29, x: 240, y: 145 },
  { slot: 17, x: 209, y: 187 },
  { slot: 6, x: 270, y: 201 },
  { slot: 23, x: 178, y: 226 },
  { slot: 9, x: 235, y: 235 },
  { slot: 2, x: 304, y: 247 },
  { slot: 27, x: 154, y: 268 },
  { slot: 7, x: 265, y: 271 },
  { slot: 4, x: 208, y: 282 },
  { slot: 12, x: 322, y: 293 },
  { slot: 20, x: 128, y: 308 },
  { slot: 26, x: 247, y: 318 },
  { slot: 24, x: 184, y: 324 },
  { slot: 8, x: 303, y: 335 },
  { slot: 19, x: 363, y: 343 },
  { slot: 1, x: 104, y: 354 },
  { slot: 10, x: 221, y: 360 },
  { slot: 16, x: 158, y: 369 },
  { slot: 3, x: 278, y: 374 },
  { slot: 14, x: 337, y: 383 },
  { slot: 5, x: 201, y: 400 },
  { slot: 22, x: 397, y: 402 },
  { slot: 28, x: 82, y: 411 },
  { slot: 18, x: 258, y: 420 },
  { slot: 11, x: 142, y: 423 },
  { slot: 25, x: 313, y: 430 },
  { slot: 15, x: 201, y: 443 },
  { slot: 21, x: 370, y: 446 },
  { slot: 13, x: 103, y: 453 },
]

const ornamentFinishes = [
  'gold', 'plum', 'pearl', 'spruce', 'cranberry', 'ice', 'gold', 'cranberry',
  'plum', 'pearl', 'ice', 'spruce', 'gold', 'plum', 'cranberry', 'pearl',
  'ice', 'spruce', 'cranberry', 'gold', 'plum', 'ice', 'cranberry', 'pearl',
  'spruce', 'gold', 'plum', 'cranberry', 'ice',
]
const ornamentShapes = ['round', 'round', 'drop', 'round', 'facet', 'round', 'drop']

const tones = ['#214a34', '#315c40', '#3d6547', '#4a7652', '#557a52', '#2c523b']
const grain = (n: number) => {
  const value = Math.sin(n * 78.233 + 19) * 43758.5453
  return value - Math.floor(value)
}
const branches = Array.from({ length: 36 }, (_, row) => {
  const y = 100 + row * 10
  const spread = 10 + row * 4.9
  return Array.from({ length: 13 }, (_, column) => {
    const index = row * 13 + column
    const shift = (column - 6) / 6
    const x = 240 + shift * spread
    const tipX = x + shift * (5 + grain(index) * 18)
    const tipY = y + 8 + grain(index + 1) * 16
    const start = [x - shift * (6 + spread * .18), y - 13 - grain(index + 2) * 12]
    const needles = Array.from({ length: 7 }, (_, needle) => {
      const t = (needle + 1) / 8
      const px = start[0] + (tipX - start[0]) * t
      const py = start[1] + (tipY - start[1]) * t
      const length = (4 + 10 * grain(index + needle * 3)) * (1 - t * .55)
      return `M${px.toFixed(1)} ${py.toFixed(1)}l${(-length).toFixed(1)} ${(length * .19).toFixed(1)}m${length.toFixed(1)} ${(-length * .19).toFixed(1)}l${length.toFixed(1)} ${(-length * .64).toFixed(1)}`
    }).join('')
    return { path: `M${start.join(' ')}Q${x} ${y} ${tipX} ${tipY}` + needles, tone: tones[index % tones.length] }
  })
}).flat()

const garlands = [
  'M195 175Q235 210 280 185',
  'M168 229Q216 278 316 244',
  'M135 294Q211 348 346 306',
  'M104 354Q180 432 374 373',
  'M73 420Q189 498 410 426',
]

const baubles = [
  [236, 126], [205, 186], [271, 200], [227, 239], [173, 260], [318, 265],
  [264, 305], [151, 325], [295, 340], [338, 345], [107, 390],
  [183, 410], [263, 415], [360, 420], [310, 456], [212, 451], [125, 447],
]

const lights = Array.from({ length: 61 }, (_, i) => {
  const y = 126 + grain(i + 82) * 320
  return { y, x: 240 + (grain(i + 7) - .5) * (y - 70) * .86, delay: grain(i + 9) * -8 }
})

const giftPileSize = 5

export function GiftArt({ design }: { design: Design }) {
  const paper = useId()
  const satin = useId()
  const stripes = useId()
  const ribbon = `url(#${satin})`
  const wrap = `url(#${paper})`
  const parcelWrap = `url(#${stripes})`
  const shape = design === 'sugarplum' ? 'round' : design === 'candy' ? 'parcel' : design === 'midnight' ? 'tall' : 'box'
  return <svg className={`christmas-gift-art gift-${design}`} viewBox="0 0 88 78" aria-hidden="true">
    <defs>
      <linearGradient id={paper} x2=".32" y2="1">
        <stop stopColor="var(--wrap-lit)" />
        <stop offset=".57" stopColor="var(--wrap)" />
        <stop offset="1" stopColor="var(--wrap-shadow)" />
      </linearGradient>
      <linearGradient id={satin} x2="1" y2=".4">
        <stop stopColor="var(--ribbon-shadow)" />
        <stop offset=".45" stopColor="var(--ribbon-light)" />
        <stop offset="1" stopColor="var(--ribbon)" />
      </linearGradient>
      {design === 'candy' && <pattern id={stripes} width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <rect width="15" height="15" fill="#fff0d6" />
        <path d="M0 0h6v15H0zm8 0h1v15H8z" fill="#b8474e" />
      </pattern>}
    </defs>
    {shape === 'round' ? <g>
      <ellipse cx="44" cy="72" rx="29" ry="4" fill="#081711" opacity=".36" />
      <path d="M18 36h52v24c0 7-11 12-26 12s-26-5-26-12Z" fill={wrap} />
      <path d="M39 39h10v32q-5 2-10 0Z" fill={ribbon} />
      <g className="gift-lid">
        <path d="M16 32h56v8c0 6-13 11-28 11s-28-5-28-11Z" fill="var(--wrap-shadow)" />
        <ellipse cx="44" cy="32" rx="28" ry="10" fill="var(--wrap-lit)" />
        <path d="m38 42 1-20 11 1-1 19v8H38Z" fill={ribbon} />
        <path d="M44 29C31 30 24 22 29 17c5-4 12 3 15 12Zm0 0c5-10 11-14 16-10 4 5-4 10-16 10Z"
          fill="none" stroke={ribbon} strokeWidth="4" />
        <ellipse cx="44" cy="29" rx="4" ry="3" fill={ribbon} />
      </g>
    </g> : shape === 'parcel' ? <g>
      <ellipse cx="44" cy="69" rx="35" ry="4" fill="#081711" opacity=".36" />
      <rect x="15" y="30" width="58" height="35" rx="13" fill={parcelWrap} />
      <path d="M18 54c12 7 36 8 52 0q-3 11-13 11H31q-11 0-13-11Z" fill="#714043" opacity=".24" />
      <g className="gift-lid">
        <path d="m20 43-16-12 1 11-3 9 18-2m48-6 16-12-1 11 3 9-18-2" fill={parcelWrap} stroke="var(--wrap-shadow)" />
        <path d="M19 40q3 6 0 12m50-12q-3 6 0 12" fill="none" stroke={ribbon} strokeWidth="4" />
        <path d="M22 40q22-11 44 0" fill="none" stroke="#fff8e5" strokeWidth="2" opacity=".6" strokeLinecap="round" />
      </g>
    </g> : <g transform={shape === 'tall' ? 'translate(14 -14) scale(.68 1.18)' : undefined}>
      <ellipse cx="44" cy="72" rx="37" ry="4" fill="#081711" opacity=".36" />
      <path d="M12 34h54v36H15q-3 0-3-3Z" fill={`url(#${paper})`} />
      <path d="m66 34 11-5v32q0 3-3 5l-8 4Z" fill="var(--wrap-shadow)" />
      {design === 'midnight' && <path d="m23 43 1 2 2 1-2 1-1 2-1-2-2-1 2-1Zm31 7 1 3 3 1-3 1-1 3-1-3-3-1 3-1Zm-30 10 1 1.5 2 .5-2 1-1 2-1-2-2-1 2-.5Z"
        fill="#e5ebff" opacity=".85" />}
      <path d="M34 34h9v36h-9Z" fill={ribbon} />
      <path d="M13 64q20 2 53 3m2-3 7-4" fill="none" stroke="var(--wrap-lit)" strokeOpacity=".48" />
      <path d="M12 36h54l11-6v5l-11 6H12Z" fill="#25150c" opacity=".25" />
      <g className="gift-lid">
        <path d="M10 26 21 19h57l-10 7Z" fill="var(--wrap-lit)" />
        <path d="M10 26h58v11H11q-2 0-2-2v-7Z" fill={`url(#${paper})`} />
        <path d="m68 26 10-7q2-1 2 2v8l-12 8Z" fill="var(--wrap-shadow)" />
        <path d="M34 26h9v11h-9Zm0 0 10-7h9l-10 7Z" fill={ribbon} />
        <path d="M42 22q-12 0-20 10l7-1 1 5q4-8 13-12 9 5 14 9l-1-6 6-1q-7-4-19-5Z" fill={ribbon} />
        <path d="M43 22C27 25 15 14 23 8c5-4 16 4 20 14Zm0 0C48 10 59 5 63 11c5 7-8 13-20 11Z"
          fill="none" stroke={ribbon} strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M25 9q8 0 15 11m6 0q7-10 14-9" fill="none" stroke="var(--ribbon-light)" strokeWidth="1" opacity=".75" />
        <ellipse cx="43" cy="22" rx="4.8" ry="3.1" fill={ribbon} />
      </g>
    </g>}
  </svg>
}

export default function Tree({ ornaments, gifts, available, selected, select, starOpen, openStar }: {
  ornaments: Ornament[]
  gifts: Pick<Package, 'id' | 'design'>[]
  available: ReadonlySet<number>
  selected: number | null
  select: (slot: number) => void
  starOpen: boolean
  openStar: () => void
}) {
  const glow = useId()
  const canopy = useId()
  const bark = useId()
  return <div className="christmas-tree">
    <div className="christmas-scene">
      <svg viewBox="0 0 480 540" aria-hidden="true" className="christmas-tree-art">
        <defs>
          <radialGradient id={glow}><stop stopColor="#e7be68" stopOpacity=".28" /><stop offset="1" stopColor="#e7be68" stopOpacity="0" /></radialGradient>
          <linearGradient id={canopy}><stop stopColor="#173828" /><stop offset=".53" stopColor="#2c523a" /><stop offset="1" stopColor="#122f25" /></linearGradient>
          <linearGradient id={bark}>
            <stop stopColor="#3f3829" /><stop offset=".35" stopColor="#8b6444" />
            <stop offset=".63" stopColor="#654831" /><stop offset="1" stopColor="#302d22" />
          </linearGradient>
        </defs>
        <ellipse cx="240" cy="280" rx="232" ry="260" fill={`url(#${glow})`} />
        <ellipse cx="240" cy="495" rx="194" ry="23" fill="#081d17" opacity=".75" />
        <g transform="translate(240 450) scale(1.24 1.27) translate(-240 -450)">
          <ellipse cx="242" cy="493" rx="42" ry="7" fill="#071d15" opacity=".8" />
          <path d="M224 430q16-6 29 1c-2 15 1 31 5 43q3 10 15 15c-9 0-17 1-23 4q-10 3-20-1l-19-1q11-7 13-17c3-15 4-30 0-44Z"
            fill={`url(#${bark})`} stroke="#332d23" strokeWidth="1.2" />
          <g fill="none" strokeLinecap="round">
            <path d="M234 453c0 11-4 19-4 26l-5 10m17-36c-1 11 1 18-3 28l-2 11m11-37q-1 8 3 18l4 15"
              stroke="#b98d60" strokeWidth="1.3" opacity=".43" />
            <path d="M228 461l-3 16-5 9m17-23q-2 8-2 15m13-7q2 7 2 17m8-10 5 9"
              stroke="#302b21" strokeWidth="1.25" opacity=".74" />
            <path d="M219 491q8-3 12-2m20 2 12-2" stroke="#a57a50" opacity=".44" />
          </g>
        </g>
        <path fill={`url(#${canopy})`} d="M240 85C220 127 202 151 182 164l20-2c-17 32-44 58-62 69l28-4c-18 37-37 55-65 73l28-5c-25 44-47 54-66 73l32-4c-18 31-42 51-62 73 22 14 76 8 103 15 59 18 139 14 200 3 47-3 88-5 106-17-27-20-46-43-60-73l27 6c-29-21-53-43-68-73l28 4c-25-19-44-41-59-73l25 6c-21-17-45-36-59-70l19 3c-25-20-42-46-57-83Z" />
        <g fill="none" strokeLinecap="round" strokeWidth="1.35">
          {branches.map((branch, i) => <path key={i} d={branch.path} stroke={branch.tone} />)}
        </g>
        <g fill="none" stroke="#dbb36c">
          {garlands.map(path => <g key={path}><path d={path} strokeWidth="1.4" opacity=".75" /><path d={path} strokeWidth="4" strokeLinecap="round" strokeDasharray=".2 8" /></g>)}
        </g>
        {lights.map(({ x, y, delay }, i) => <g key={i} className="christmas-light" style={{ animationDelay: delay + 's' }}>
          <circle cx={x} cy={y} r="7" fill="#ffdc8a" opacity=".13" />
          <circle cx={x} cy={y} r={i % 4 === 0 ? 2.7 : 1.8} fill={i % 5 === 0 ? '#e99679' : '#ffe6ab'} />
        </g>)}
        {baubles.map(([x, y], i) => <g key={x + ':' + y}>
          <path d={`M${x} ${y - 10}v5`} stroke="#dec789" />
          <circle cx={x} cy={y} r="5.4" fill={['#a85343', '#e2ac5c', '#e8dac2'][i % 3]} stroke="#f8dd9f" strokeWidth=".55" />
          <circle cx={x - 1.6} cy={y - 1.9} r="1.1" fill="#fff3cf" opacity=".85" />
        </g>)}
        <circle cx="240" cy="66" r="43" fill={`url(#${glow})`} />
        <path d="m240 37 8 19 21 2-16 14 5 21-18-11-18 11 5-21-16-14 21-2z" fill="#f0cb76" stroke="#ffedb9" strokeWidth="2" />
        <path d="m240 45 1 25 15 18-16-10-15 10 6-18-14-10 18 1z" fill="#ffe9a6" opacity=".75" />
      </svg>
      <button className="christmas-star-trigger" type="button" aria-label="Christmas star surprise"
        aria-haspopup="dialog" aria-expanded={starOpen} onClick={openStar} />
      {ornamentPositions.map(({ slot, x, y }, index) => {
        const person = ornaments.find(item => item.slot === slot)
        const shape = ornamentShapes[index % ornamentShapes.length]
        const className = `christmas-ornament ornament-${ornamentFinishes[index]} ornament-${shape}`
        const style = { left: x / 4.8 + '%', top: y / 5.4 + '%' }
        if (!person) return <span key={slot} className={className} style={style} aria-hidden="true" />
        const label = person.is_self ? person.display_name + ' (Yours)' : person.display_name
        return <button key={slot} type="button" className={className} style={style}
          aria-label={label} aria-pressed={selected === slot} data-available={available.has(slot)}
          onClick={() => select(slot)}>
          <span>{person.display_name}{person.is_self && <small> · Yours</small>}</span>
        </button>
      })}
    </div>
    {gifts.length > 0 && <div className="christmas-tree-presents" role="img"
      aria-label={gifts.length === 1 ? '1 received present' : `${gifts.length} received presents`}>
      <div className="christmas-gift-pile" data-count={Math.min(gifts.length, giftPileSize)}>
        {gifts.slice(0, giftPileSize).map(gift => <GiftArt key={gift.id} design={gift.design} />)}
      </div>
      {gifts.length > giftPileSize && <div className="christmas-gift-overflow">
        {gifts.slice(giftPileSize).map(gift => <GiftArt key={gift.id} design={gift.design} />)}
      </div>}
    </div>}
  </div>
}

export const giftName = (design: Design) => designs[design] ?? 'Gift'
