export type Practice = [question: string, answer: string]

export type SimulationId = 'motion' | 'rays' | 'images' | 'waves' | 'circuit' | 'buoyancy'

export interface Topic {
  id: string
  title: string
  summary: string
  concepts: string[]
  formulas?: string[]
  mistakes: string[]
  example: string
  practice: Practice[]
  simulation?: SimulationId
  links?: { label: string; url: string }[]
}

export interface Unit {
  id: string
  title: string
  topics: Topic[]
}

export interface Subject {
  id: string
  title: string
  units: Unit[]
}

export interface ResourceInput {
  subject_id: string
  unit_id: string
  topic_id: string
  class_group: string
  title: string
  body: string
  practice: Practice[]
}

export interface StudyResource extends ResourceInput {
  id: string
  author_id: string | null
}
