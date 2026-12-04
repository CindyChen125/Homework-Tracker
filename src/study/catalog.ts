import { electricity } from './physics/electricity'
import { mechanics } from './physics/mechanics'
import { thermalWaves } from './physics/thermal-waves'
import type { Subject } from './types'

export const subjects: Subject[] = [
  { id: 'physics', title: 'Physics', units: [...mechanics, ...thermalWaves, ...electricity] },
]

export const topics = subjects.flatMap(subject =>
  subject.units.flatMap(unit => unit.topics.map(topic => ({ subject, unit, topic }))),
)

export function topicHref({ subject, unit, topic }: (typeof topics)[number]) {
  return '#/study-hub?' + new URLSearchParams({ subject: subject.id, unit: unit.id, topic: topic.id })
}

export function matchesSearch(query: string, ...values: string[]) {
  const normalize = (value: string) => value.toLowerCase().replace(/[‘’']/g, '')
  const combined = normalize(values.join(' '))
  return normalize(query).trim().split(/\s+/).every(word => combined.includes(word))
}
