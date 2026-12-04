import { useState, type FormEvent } from 'react'
import Icon from '../components/Icon'
import { classLabel, EC_CLASSES, EE_CLASSES, MATH_CLASSES } from '../lib/class-choices'
import type { StudyStore } from '../lib/study-store'
import type { Account } from '../lib/store'
import type { ResourceInput } from './types'
import { Markdown, PracticeList } from './Markdown'

export function groupLabel(group: string) {
  return group === 'all' ? 'All class groups' : classLabel(group)
}

export default function ResourceEditor({ initial, id, user, canChangeGroup, store, onClose, onSaved }: {
  initial: ResourceInput
  id?: string
  user: Account
  canChangeGroup: boolean
  store: StudyStore
  onClose: () => void
  onSaved: (id: string) => void
}) {
  const [draft, setDraft] = useState(initial)
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const groups = user.role === 'admin' ? [...EC_CLASSES, ...EE_CLASSES, ...MATH_CLASSES]
    : [user.ec_class, user.ee_class, user.math_class].filter((group): group is string => !!group)

  async function save(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    if (!draft.title.trim() || !draft.body.trim() || draft.practice.some(pair => pair.some(value => !value.trim()))) {
      setError('Enter a title and notes, and complete each practice question and answer.')
      return
    }
    setError('')
    setBusy(true)
    try {
      onSaved(await store.save(draft, id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this resource.')
      setBusy(false)
    }
  }

  return (
    <form className="study-editor" onSubmit={save}>
      <h3>{id ? 'Edit resource' : 'Add resource'}</h3>
      <fieldset disabled={busy}>
        <label className="field"><span className="field-label">Title</span>
          <input autoFocus required maxLength={120} value={draft.title}
            onChange={e => setDraft({ ...draft, title: e.target.value })} />
        </label>
        <label className="field"><span className="field-label">Audience</span>
          <select disabled={!canChangeGroup} value={draft.class_group}
            onChange={e => setDraft({ ...draft, class_group: e.target.value })}>
            <option value="all">All class groups</option>
            {[...new Set([...groups, ...(initial.class_group === 'all' ? [] : [initial.class_group])])]
              .map(group => <option key={group} value={group}>{groupLabel(group)}</option>)}
          </select>
        </label>
        <label className="field"><span className="field-label">Notes</span>
          <textarea required rows={8} maxLength={16000} value={draft.body} aria-describedby="study-markdown-help"
            onChange={e => setDraft({ ...draft, body: e.target.value })} />
        </label>
        <p id="study-markdown-help" className="small muted">Use Markdown for headings, lists and links. Write inline maths as <code>$…$</code> and equations on their own lines between <code>$$</code> markers.</p>
        {draft.practice.map(([question, answer], index) => (
          <div className="study-question-edit" key={index}>
            <label className="field"><span className="field-label">Question {index + 1}</span>
              <input required maxLength={500} value={question} onChange={e => setDraft({
                ...draft, practice: draft.practice.map((pair, i) => i === index ? [e.target.value, answer] : pair),
              })} />
            </label>
            <label className="field"><span className="field-label">Answer</span>
              <textarea required rows={2} maxLength={2000} value={answer} onChange={e => setDraft({
                ...draft, practice: draft.practice.map((pair, i) => i === index ? [question, e.target.value] : pair),
              })} />
            </label>
            <button type="button" className="link-btn danger" onClick={() => setDraft({
              ...draft, practice: draft.practice.filter((_, i) => i !== index),
            })}>Remove question {index + 1}</button>
          </div>
        ))}
        <div className="study-actions">
          {draft.practice.length < 8 && <button type="button" className="btn-secondary" onClick={() => setDraft({
            ...draft, practice: [...draft.practice, ['', '']],
          })}><Icon name="plus" size={16} /> Add practice question</button>}
          <button type="button" className="link-btn" aria-expanded={preview} onClick={() => setPreview(!preview)}>
            {preview ? 'Hide preview' : 'Preview'}
          </button>
        </div>
      </fieldset>
      {preview && <div className="study-preview">
        <h4>Preview</h4>
        <Markdown>{draft.body}</Markdown>
        {draft.practice.length > 0 && <PracticeList questions={draft.practice} />}
      </div>}
      {error && <p className="alert error" role="alert">{error}</p>}
      <div className="study-actions">
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save resource'}</button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={onClose}>Cancel</button>
      </div>
    </form>
  )
}
