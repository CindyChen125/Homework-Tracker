import type { NewItem } from './store'

const keyFor = (userId: string) => `classboard-homework-draft:v1:${userId}`
const TYPES = new Set(['daily', 'project', 'test', 'other'])

/** Drafts stay in this browser and are keyed by account, never by tab. */
export function readHomeworkDraft(userId: string): NewItem | null {
  try {
    const raw = localStorage.getItem(keyFor(userId))
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return null
    const item = (value as { item?: unknown }).item
    if (!item || typeof item !== 'object') return null
    const draft = item as Record<string, unknown>
    if (typeof draft.title !== 'string' || typeof draft.subject !== 'string' ||
      typeof draft.type !== 'string' || !TYPES.has(draft.type) ||
      typeof draft.assigned_date !== 'string' || typeof draft.due_date !== 'string' ||
      !(draft.notes === null || typeof draft.notes === 'string') ||
      !(draft.link === null || typeof draft.link === 'string')) return null
    return draft as unknown as NewItem
  } catch {
    return null
  }
}

export function saveHomeworkDraft(userId: string, item: NewItem): boolean {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify({ item }))
    return true
  } catch {
    return false
  }
}

export function clearHomeworkDraft(userId: string) {
  try { localStorage.removeItem(keyFor(userId)) } catch { /* Storage may be disabled. */ }
}
