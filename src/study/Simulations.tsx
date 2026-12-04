import { useId, useState, type ReactNode } from 'react'
import { buoyancy, formedImage, refractedAngle, resistorCircuit, travelled, wavelength } from './models'
import type { SimulationId } from './types'

function Slider({ label, value, min, max, step = 1, unit, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (value: number) => void
}) {
  return <label className="study-slider">
    <span>{label}<strong>{value} {unit}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
  </label>
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return <svg className="study-figure" viewBox="0 0 360 220" role="img" aria-label={label}>{children}</svg>
}

function Readings({ items }: { items: [string, string][] }) {
  return <dl className="study-readings">
    {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
}

function Motion() {
  const [first, setFirst] = useState(4)
  const [last, setLast] = useState(2)
  const [time, setTime] = useState(7)
  const distance = travelled(first, last, time)
  const x = (t: number) => 47 + t * 28
  const y = (d: number) => 179 - d * 2.25
  const points = [0, 4, 6, 10].map(t => `${x(t)},${y(travelled(first, last, t))}`).join(' ')

  return <>
    <p>Set the speeds for two parts of a walk. The walker stops between 4 s and 6 s. Use the time slider to read a point on the graph.</p>
    <Figure label={`Distance–time graph: ${first} metres per second for 4 seconds, stopped for 2 seconds, then ${last} metres per second for 4 seconds. At ${time} seconds the walker has travelled ${distance.toFixed(1)} metres.`}>
      {[0, 16, 32, 48, 64].map(d => <g key={d}>
        <line className="sim-grid" x1={47} x2={327} y1={y(d)} y2={y(d)} />
        <text x={38} y={y(d) + 4} textAnchor="end">{d}</text>
      </g>)}
      {[0, 2, 4, 6, 8, 10].map(t => <text key={t} x={x(t)} y={196} textAnchor="middle">{t}</text>)}
      <path className="sim-axis" d="M47 32v147h280" />
      <text x={47} y={21}>Distance (m)</text><text x={327} y={214} textAnchor="end">Time (s)</text>
      <polyline className="sim-main" points={points} />
      <line className="sim-guide" x1={x(time)} x2={x(time)} y1={179} y2={y(distance)} />
      <circle className="sim-dot" cx={x(time)} cy={y(distance)} r={5} />
    </Figure>
    <div className="study-controls">
      <Slider label="Speed before stop" value={first} min={0} max={8} unit="m/s" onChange={setFirst} />
      <Slider label="Speed after stop" value={last} min={0} max={8} unit="m/s" onChange={setLast} />
      <Slider label="Read at time" value={time} min={0} max={10} step={0.5} unit="s" onChange={setTime} />
    </div>
    <Readings items={[[`Distance at ${time} s`, distance.toFixed(1) + ' m'], ['Average speed over 10 s', (travelled(first, last, 10) / 10).toFixed(1) + ' m/s']]} />
    <p className="study-prompt">Try the same speed before and after the stop. Which parts have the same slope?</p>
  </>
}

const media = [
  { label: 'Air', index: 1 },
  { label: 'Water', index: 1.33 },
  { label: 'Glass', index: 1.50 },
  { label: 'Diamond', index: 2.42 },
]

function Rays() {
  const [angle, setAngle] = useState(40)
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(1)
  const first = media[from]
  const second = media[to]
  const bent = refractedAngle(angle, first.index, second.index)
  const incident = angle * Math.PI / 180
  const normalX = 180
  const surfaceY = 110
  const reflectionX = normalX + 82 * Math.sin(incident)
  const reflectionY = surfaceY - 82 * Math.cos(incident)
  const refracted = (bent ?? 0) * Math.PI / 180
  const marker = useId()

  return <>
    <p>Choose two materials and change the angle of the incoming ray. All angles are measured from the dashed normal.</p>
    <Figure label={`A ${angle} degree ray in ${first.label}. ${from === to ? 'No reflection.' : `Reflection at ${angle} degrees.`} ${bent === null ? 'Total internal reflection.' : `It refracts into ${second.label} at ${bent.toFixed(1)} degrees.`}`}>
      <defs><marker id={marker} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse">
        <path fill="context-stroke" d="M0 0 6 3 0 6Z" />
      </marker></defs>
      <rect className="sim-fill" x={0} y={surfaceY} width={360} height={110} />
      <path className="sim-axis" d="M0 110h360" /><path className="sim-guide" d="M180 14v192" />
      <text x={14} y={22}>{first.label} · n = {first.index.toFixed(2)}</text>
      <text x={14} y={203}>{second.label} · n = {second.index.toFixed(2)}</text>
      <text x={189} y={20}>Normal</text>
      <line className="sim-main" x1={normalX - 100 * Math.sin(incident)} y1={surfaceY - 100 * Math.cos(incident)}
        x2={normalX} y2={surfaceY} markerEnd={`url(#${marker})`} />
      {first.index !== second.index && <line className="sim-alt" x1={normalX} y1={surfaceY} x2={reflectionX} y2={reflectionY} markerEnd={`url(#${marker})`} />}
      {bent !== null && <line className="sim-main" x1={normalX} y1={surfaceY} x2={normalX + 104 * Math.sin(refracted)}
        y2={surfaceY + 104 * Math.cos(refracted)} markerEnd={`url(#${marker})`} />}
      {from === to && <text x={350} y={203} textAnchor="end">Same medium</text>}
    </Figure>
    <div className="study-controls">
      <label className="field"><span className="field-label">From</span>
        <select value={from} onChange={e => setFrom(Number(e.target.value))}>{media.map((m, i) => <option key={m.label} value={i}>{m.label}</option>)}</select>
      </label>
      <label className="field"><span className="field-label">Into</span>
        <select value={to} onChange={e => setTo(Number(e.target.value))}>{media.map((m, i) => <option key={m.label} value={i}>{m.label}</option>)}</select>
      </label>
      <Slider label="Incident angle" value={angle} min={0} max={85} unit="°" onChange={setAngle} />
    </div>
    <Readings items={[
      ['Reflected angle', first.index === second.index ? 'No reflection' : angle + '°'],
      ['Refracted angle', bent === null ? 'Total internal reflection' : bent.toFixed(1) + '°'],
      ...(first.index > second.index ? [['Critical angle', (Math.asin(second.index / first.index) * 180 / Math.PI).toFixed(1) + '°'] as [string, string]] : []),
    ]} />
    <p className="study-prompt">Switch from glass to air. Find the first whole-degree setting where the refracted ray disappears.</p>
  </>
}

const optics = [
  { label: 'Convex lens', mirror: false, sign: 1 },
  { label: 'Concave lens', mirror: false, sign: -1 },
  { label: 'Concave mirror', mirror: true, sign: 1 },
  { label: 'Convex mirror', mirror: true, sign: -1 },
]

function Images() {
  const [device, setDevice] = useState(0)
  const [distance, setDistance] = useState(20)
  const [length, setLength] = useState(10)
  const optic = optics[device]
  const focal = length * optic.sign
  const direction = optic.mirror ? -1 : 1
  const image = formedImage(distance, focal)
  const description = image
    ? `${image.distance > 0 ? 'Real' : 'Virtual'}, ${image.magnification < 0 ? 'inverted' : 'upright'}`
    : 'No finite image'
  const x = (cm: number) => 180 + cm * 3
  const y = (cm: number) => 110 - cm * 3
  const height = 7
  const imageX = image ? direction * image.distance : 0
  const imageY = image ? height * image.magnification : 0
  const showImage = image && Math.abs(imageX) <= 55 && Math.abs(imageY) <= 31
  const extension = image && image.distance < 0
  const endpoint = 59
  const ray1 = (d: number) => height * (1 - d / focal)
  const ray2 = (d: number) => -height * d / distance
  const clip = useId()
  const arrow = useId()

  return <>
    <p>Move the object and compare where two rays meet. Dashed lines trace rays backward to a virtual image. The diagram uses the thin-lens and paraxial mirror approximations.</p>
    <Figure label={`${optic.label}, object ${distance} centimetres away. ${description}.`}>
      <defs>
        <clipPath id={clip}><rect x={2} y={26} width={356} height={167} /></clipPath>
        <marker id={arrow} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
          <path fill="context-stroke" d="M0 0 5 2.5 0 5Z" />
        </marker>
      </defs>
      <path className="sim-axis" d="M6 110h348" />
      <g clipPath={`url(#${clip})`}>
        <path className="sim-optic" d={optic.mirror
          ? (optic.sign === 1 ? 'M168 39Q192 110 168 181' : 'M192 39Q168 110 192 181')
          : (optic.sign === 1 ? 'M180 39Q208 110 180 181Q152 110 180 39Z' : 'M168 39H192Q178 110 192 181H168Q182 110 168 39Z')} />
        <path className="sim-guide" d="M180 36v148" />
        <path className="sim-main" d={`M${x(-distance)} ${y(height)}H180L${x(direction * endpoint)} ${y(ray1(endpoint))}`} />
        <path className="sim-alt" d={`M${x(-distance)} ${y(height)}L180 110 ${x(direction * endpoint)} ${y(ray2(endpoint))}`} />
        {extension && <>
          <path className="sim-main sim-extension" d={`M180 ${y(height)}L${x(-direction * endpoint)} ${y(ray1(-endpoint))}`} />
          <path className="sim-alt sim-extension" d={`M180 110L${x(-direction * endpoint)} ${y(ray2(-endpoint))}`} />
        </>}
        <line className="sim-object" x1={x(-distance)} x2={x(-distance)} y1={110} y2={y(height)} markerEnd={`url(#${arrow})`} />
        {showImage && <line className="sim-image" x1={x(imageX)} x2={x(imageX)} y1={110} y2={y(imageY)} markerEnd={`url(#${arrow})`} />}
        {(optic.mirror ? [direction * focal] : [-length, length]).map(point => <g key={point}>
          <circle className="sim-dot" cx={x(point)} cy={110} r={3} />
          <text x={x(point)} y={136} textAnchor="middle">F</text>
        </g>)}
      </g>
      <text x={12} y={208}>F = focus</text>
      <text x={348} y={208} textAnchor="end">{image && !showImage ? 'Image outside view' : 'Principal axis'}</text>
    </Figure>
    <div className="study-controls">
      <label className="field"><span className="field-label">Optical device</span>
        <select value={device} onChange={e => setDevice(Number(e.target.value))}>
          {optics.map((o, i) => <option key={o.label} value={i}>{o.label}</option>)}
        </select>
      </label>
      <Slider label="Object distance" value={distance} min={5} max={50} unit="cm" onChange={setDistance} />
      <Slider label="Focal length (magnitude)" value={length} min={5} max={20} unit="cm" onChange={setLength} />
    </div>
    <Readings items={[
      ['Image type', description],
      ['Signed image distance', image ? image.distance.toFixed(1) + ' cm' : '—'],
      ['Magnification', image ? image.magnification.toFixed(2) + '×' : '—'],
    ]} />
    <p className="study-prompt">Use the convex lens. Move the object from beyond the focus to inside it. When does the image become upright?</p>
  </>
}

function Waves() {
  const [frequency, setFrequency] = useState(343)
  const [amplitude, setAmplitude] = useState(40)
  const [phase, setPhase] = useState(0)
  const lambda = wavelength(343, frequency)
  const x = (metres: number) => 45 + 73 * metres
  const points = Array.from({ length: 321 }, (_, i) => {
    const m = i / 80
    return `${x(m)},${107 - 1.4 * amplitude * Math.sin(2 * Math.PI * (m / lambda - phase / 100))}`
  }).join(' ')

  return <>
    <p>This snapshot plots pressure variations in air along a 4 m path. A crest is a compression and a trough is a rarefaction. Scrub through one cycle to see the pattern move.</p>
    <Figure label={`Pressure wave with frequency ${frequency} hertz, wavelength ${lambda.toFixed(2)} metres and amplitude ${amplitude} arbitrary units.`}>
      <path className="sim-axis" d="M45 33v145h292M45 107h292" />
      <text x={45} y={21}>Pressure variation</text>
      {[0, 1, 2, 3, 4].map(m => <g key={m}>
        <line className="sim-grid" x1={x(m)} x2={x(m)} y1={33} y2={178} />
        <text x={x(m)} y={197} textAnchor="middle">{m}</text>
      </g>)}
      <polyline className="sim-main" points={points} />
      <text x={337} y={215} textAnchor="end">Distance (m)</text>
    </Figure>
    <div className="study-controls">
      <Slider label="Frequency" value={frequency} min={100} max={800} unit="Hz" onChange={setFrequency} />
      <Slider label="Pressure amplitude" value={amplitude} min={5} max={50} unit="a.u." onChange={setAmplitude} />
      <Slider label="Time through a cycle" value={phase} min={0} max={100} unit="%" onChange={setPhase} />
    </div>
    <Readings items={[[ 'Speed in air at 20°C', '343 m/s' ], [ 'Wavelength', lambda.toFixed(2) + ' m' ], [ 'Period', (1_000 / frequency).toFixed(2) + ' ms' ]]} />
    <p className="study-prompt">Double the frequency from 200 Hz to 400 Hz. What happens to the distance between crests?</p>
  </>
}

function Circuit() {
  const [voltage, setVoltage] = useState(6)
  const [resistance, setResistance] = useState(12)
  const [closed, setClosed] = useState(true)
  const readings = resistorCircuit(voltage, resistance, closed)
  return <>
    <p>Change the supply voltage or resistance. This model uses an ideal battery and a resistor whose resistance stays constant.</p>
    <Figure label={`A ${closed ? 'closed' : 'open'} circuit with a ${voltage} volt battery and a ${resistance} ohm resistor. Current is ${readings.current.toFixed(2)} amperes.`}>
      <path className="sim-main" d="M163 164H62V63h80m76 0h80v101H180" />
      <path className="sim-object" d="M163 144v40m17-29v18" />
      <path className="sim-main" d="M142 63l8-12 12 24 12-24 12 24 12-24 12 24 8-12" />
      <rect x={285} y={89} width={28} height={47} className="sim-cover" />
      <circle className="sim-dot" cx={298} cy={94} r={4} /><circle className="sim-dot" cx={298} cy={131} r={4} />
      <line className="sim-main" x1={298} y1={131} x2={closed ? 298 : 320} y2={94} />
      {closed && voltage > 0 && <path className="sim-alt" d="M62 109V89m-5 6 5-6 5 6m187-32h20m-6-5 6 5-6 5" />}
      <text x={180} y={32} textAnchor="middle">{resistance} Ω resistor</text>
      <text x={150} y={149}>+</text>
      <text x={185} y={149}>−</text>
      <text x={180} y={204} textAnchor="middle">{voltage} V supply</text>
    </Figure>
    <div className="study-controls">
      <Slider label="Supply voltage" value={voltage} min={0} max={12} step={0.5} unit="V" onChange={setVoltage} />
      <Slider label="Resistance" value={resistance} min={2} max={24} unit="Ω" onChange={setResistance} />
      <label className="study-check"><input type="checkbox" checked={closed} onChange={e => setClosed(e.target.checked)} /> Switch closed</label>
    </div>
    <Readings items={[
      ['Current', readings.current.toFixed(2) + ' A'],
      ['Voltage across resistor', readings.resistorVoltage.toFixed(1) + ' V'],
      ['Resistor power', readings.power.toFixed(2) + ' W'],
    ]} />
    <p className="study-prompt">Keep voltage fixed. What happens to current when resistance doubles? Open the switch and check again.</p>
  </>
}

function Float() {
  const [objectDensity, setObjectDensity] = useState(600)
  const [fluidDensity, setFluidDensity] = useState(1000)
  const volume = 0.001
  const result = buoyancy(objectDensity, fluidDensity, volume)
  const water = 89
  const size = 55
  const top = water - size * (1 - result.fraction) + (objectDensity >= fluidDensity ? 17 : 0)
  const marker = useId()
  return <>
    <p>A 1 L block is placed in a liquid. The diagram shows its floating position or a fully immersed snapshot. Compare weight and upthrust to predict what happens on release.</p>
    <Figure label={`${result.state}. ${Math.round(result.fraction * 100)} percent submerged. Upthrust ${result.lift.toFixed(2)} newtons, weight ${result.weight.toFixed(2)} newtons.`}>
      <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path fill="context-stroke" d="M0 0 7 3.5 0 7Z" />
      </marker></defs>
      <path className="sim-fill" d="M45 89h270v106H45Z" />
      <path className="sim-axis" d="M45 52v143h270V52M45 89h270" />
      <text x={58} y={112}>Liquid surface</text>
      <rect className="sim-block" x={153} y={top} width={size} height={size} rx={3} />
      <line className="sim-main" x1={168} y1={top + 27} x2={168} y2={top + 27 - 3.6 * result.lift} markerEnd={`url(#${marker})`} />
      <line className="sim-alt" x1={194} y1={top + 27} x2={194} y2={top + 27 + 3.6 * result.weight} markerEnd={`url(#${marker})`} />
      <text x={161} y={top + 30 - 3.6 * result.lift} textAnchor="end">Upthrust</text>
      <text x={203} y={top + 30 + 3.6 * result.weight}>Weight</text>
    </Figure>
    <div className="study-controls">
      <Slider label="Block density" value={objectDensity} min={200} max={1600} step={50} unit="kg/m³" onChange={setObjectDensity} />
      <Slider label="Liquid density" value={fluidDensity} min={600} max={1300} step={50} unit="kg/m³" onChange={setFluidDensity} />
    </div>
    <Readings items={[
      ['On release', result.state],
      ['Submerged volume', (result.fraction * 100).toFixed(1) + '%'],
      ['Upthrust', result.lift.toFixed(2) + ' N'],
      ['Weight', result.weight.toFixed(2) + ' N'],
    ]} />
    <p className="study-prompt">Match the two densities, then make the liquid denser. How much of the block remains below the surface?</p>
  </>
}

const simulations = { motion: Motion, rays: Rays, images: Images, waves: Waves, circuit: Circuit, buoyancy: Float }

export default function Simulations({ simulation }: { simulation: SimulationId }) {
  const Model = simulations[simulation]
  return <div className="study-simulation"><Model /></div>
}
