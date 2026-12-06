import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import type { WeeklyNoticeStore } from '../lib/weekly-notice-store'
import { NOTICE_BODY_LIMIT, noticeDateRange, validateNotice, type WeeklyNotice as Notice } from '../lib/weekly-notice'
import Icon from './Icon'

const NoticeMarkdown = lazy(() => import('./NoticeMarkdown'))
type Draft = Omit<Notice, 'week_number'> & { week_number: string }
const emptyDraft: Draft = { week_number: '', starts_on: '', ends_on: '', body: '' }

export default function WeeklyNotice({ notices, canEdit, canRemove }: { notices: WeeklyNoticeStore; canEdit: boolean; canRemove: boolean }) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const [opened, setOpened] = useState(false)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [mode, setMode] = useState<'read' | 'edit' | 'preview'>('read')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let current = true
    notices.read().then(value => {
      if (current) setNotice(value)
    }).catch(error => {
      if (current) setLoadError((error as Error).message)
    }).finally(() => {
      if (current) setLoading(false)
    })
    return () => { current = false }
  }, [notices, retry])

  function beginEdit() {
    setDraft(notice ? { ...notice, week_number: String(notice.week_number) } : emptyDraft)
    setActionError('')
    setStatus('')
    setMode('edit')
  }

  const candidate = { ...draft, week_number: Number(draft.week_number) }
  function preview(event: FormEvent) {
    event.preventDefault()
    setActionError('')
    try {
      validateNotice(candidate)
      setMode('preview')
    } catch (error) {
      setActionError((error as Error).message)
    }
  }

  async function publish() {
    if (busy) return
    setBusy(true)
    setActionError('')
    try {
      setNotice(await notices.publish(candidate))
      setMode('read')
      setStatus('Notice published.')
    } catch (error) {
      setActionError((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (busy || !window.confirm('Remove the published weekly notice?')) return
    setBusy(true)
    setStatus('')
    setActionError('')
    try {
      await notices.remove()
      setNotice(null)
      setStatus('Notice removed.')
    } catch (error) {
      setActionError((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!notice && !canEdit) return null

  return (
    <details className="weekly-notice" onToggle={event => {
      if (event.currentTarget.open) setOpened(true)
    }}>
      <summary className="weekly-notice-toggle">
        <span className="weekly-notice-title">Weekly Notice</span>
        {notice && <span className="weekly-notice-dates">
          Week {notice.week_number} · {noticeDateRange(notice.starts_on, notice.ends_on)}
        </span>}
        <Icon name="down" size={18} />
      </summary>
      {opened && <div className="weekly-notice-content">
        {loading && <p role="status" className="muted">Loading notice…</p>}
        {loadError && <div className="alert error" role="alert">
          {loadError}
          <button className="link-btn" onClick={() => {
            setLoading(true)
            setLoadError('')
            setRetry(value => value + 1)
          }}>Retry</button>
        </div>}
        {status && <p className="alert ok" role="status">{status}</p>}
        {actionError && <p className="alert error" role="alert">{actionError}</p>}
        {!loading && !loadError && mode === 'read' && <>
          {notice ? <Suspense fallback={<p className="muted" role="status">Loading text…</p>}>
            <NoticeMarkdown>{notice.body}</NoticeMarkdown>
          </Suspense> : <p className="muted">No notice has been published.</p>}
          {canEdit && <div className="weekly-notice-actions">
            <button className="btn-secondary" onClick={beginEdit} disabled={busy}>
              {notice ? 'Edit notice' : 'Write notice'}
            </button>
            {notice && canRemove && <button className="link-btn danger" onClick={() => void remove()} disabled={busy}>
              {busy ? 'Removing…' : 'Remove notice'}
            </button>}
          </div>}
        </>}
        {canEdit && mode === 'edit' && <form className="weekly-notice-form" onSubmit={preview}>
          <div className="weekly-notice-fields">
            <label className="field"><span className="field-label">Week number</span>
              <input type="number" min={1} max={53} step={1} required value={draft.week_number}
                onChange={event => setDraft({ ...draft, week_number: event.target.value })} />
            </label>
            <label className="field"><span className="field-label">Start date</span>
              <input type="date" min="0001-01-01" max="9999-12-31" required value={draft.starts_on}
                onChange={event => setDraft({ ...draft, starts_on: event.target.value })} />
            </label>
            <label className="field"><span className="field-label">End date</span>
              <input type="date" min={draft.starts_on || '0001-01-01'} max="9999-12-31" required value={draft.ends_on}
                onChange={event => setDraft({ ...draft, ends_on: event.target.value })} />
            </label>
          </div>
          <label className="field"><span className="field-label">Notice content</span>
            <textarea required rows={8} maxLength={NOTICE_BODY_LIMIT} value={draft.body}
              aria-describedby="weekly-notice-format"
              onChange={event => setDraft({ ...draft, body: event.target.value })} />
          </label>
          <p id="weekly-notice-format" className="small muted">Use plain text or Markdown. Chinese and English are supported.</p>
          <div className="weekly-notice-actions">
            <button className="btn-primary">Preview notice</button>
            <button type="button" className="btn-secondary" onClick={() => { setMode('read'); setActionError('') }}>Cancel</button>
          </div>
        </form>}
        {canEdit && mode === 'preview' && <section aria-label="Notice preview">
          <h2>Preview</h2>
          <p className="weekly-notice-preview-meta">Week {candidate.week_number} · {noticeDateRange(candidate.starts_on, candidate.ends_on)}</p>
          <Suspense fallback={<p className="muted" role="status">Loading preview…</p>}>
            <NoticeMarkdown>{candidate.body}</NoticeMarkdown>
            {notice && <p className="small muted">Publishing replaces the current notice.</p>}
            <div className="weekly-notice-actions">
              <button className="btn-primary" disabled={busy} onClick={() => void publish()}>{busy ? 'Publishing…' : 'Publish notice'}</button>
              <button className="btn-secondary" disabled={busy} onClick={() => { setMode('edit'); setActionError('') }}>Back to editing</button>
            </div>
          </Suspense>
        </section>}
      </div>}
    </details>
  )
}
