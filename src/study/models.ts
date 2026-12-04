export function travelled(first: number, last: number, time: number) {
  return first * Math.min(time, 4) + last * Math.max(time - 6, 0)
}

export function refractedAngle(angle: number, from: number, to: number) {
  const sine = from / to * Math.sin(angle * Math.PI / 180)
  return sine > 1 + 1e-12 ? null : Math.asin(Math.min(1, sine)) * 180 / Math.PI
}

export function formedImage(objectDistance: number, focalLength: number) {
  if (objectDistance === focalLength) return null
  const distance = focalLength * objectDistance / (objectDistance - focalLength)
  return { distance, magnification: -distance / objectDistance }
}

export function wavelength(speed: number, frequency: number) {
  return speed / frequency
}

export function resistorCircuit(voltage: number, resistance: number, closed: boolean) {
  const current = closed ? voltage / resistance : 0
  return { current, resistorVoltage: current * resistance, power: current * current * resistance }
}

export function buoyancy(objectDensity: number, fluidDensity: number, volume: number) {
  const fraction = Math.min(1, objectDensity / fluidDensity)
  const weight = objectDensity * volume * 9.8
  const lift = fluidDensity * volume * fraction * 9.8
  const state = objectDensity < fluidDensity ? 'Floats' : objectDensity > fluidDensity ? 'Sinks' : 'Neutral buoyancy'
  return { fraction, weight, lift, state }
}
