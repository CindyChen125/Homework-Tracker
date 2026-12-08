import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Icon from '../components/Icon'
import { Wordmark } from '../components/ui'
import { designs, UNLOCK_AT, type ChristmasStore, type Design, type EventState, type Package, type Report, type Wish } from './api'
import Tree, { GiftArt, giftName } from './Tree'
import OrnamentRoster from './OrnamentRoster'
import './christmas.css'

type Snapshot = { state: EventState; sampledAt: number }
type GiftDraft = { design: Design; wish: string }
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.'

function GiftFields({ draft, change, busy }: { draft: GiftDraft; change: (draft: GiftDraft) => void; busy: boolean }) {
  return <>
    <fieldset className="christmas-designs" disabled={busy}><legend className="field-label">Gift design</legend>
      {(Object.entries(designs) as [Design, string][]).map(([id, label]) => <label key={id}>
        <input type="radio" name="christmas-design" value={id} checked={draft.design === id}
          onChange={() => change({ ...draft, design: id })} />
        <GiftArt design={id} />{label}
      </label>)}
    </fieldset>
    <label className="field"><span className="field-label">Christmas wish</span>
      <textarea rows={3} maxLength={280} required value={draft.wish} disabled={busy}
        onChange={event => change({ ...draft, wish: event.target.value })}
        placeholder="A Christmas wish, a compliment, or a few kind words…" />
    </label>
    <p className="christmas-characters small muted">{draft.wish.length}/280</p>
  </>
}

function Countdown({ snapshot, refresh }: { snapshot: Snapshot | null; refresh: () => Promise<void> }) {
  const [tick, setTick] = useState(() => performance.now())
  useEffect(() => {
    const interval = window.setInterval(() => setTick(performance.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])
  const now = snapshot
    ? Date.parse(snapshot.state.server_now) + Math.max(0, tick - snapshot.sampledAt)
    : Date.now()
  const seconds = Math.max(0, Math.ceil((Date.parse(snapshot?.state.unlock_at ?? UNLOCK_AT) - now) / 1000))
  const awaiting = seconds === 0 && snapshot !== null && !snapshot.state.unlocked
  useEffect(() => {
    if (!awaiting) return
    const timer = window.setTimeout(() => void refresh(), 750)
    return () => window.clearTimeout(timer)
  }, [awaiting, refresh, snapshot])
  if (snapshot?.state.unlocked) return <p className="christmas-open-status">Presents are ready to open</p>
  const remaining: [number, string][] = [
    [Math.floor(seconds / 86400), 'days'], [Math.floor(seconds / 3600) % 24, 'hours'],
    [Math.floor(seconds / 60) % 60, 'min'], [seconds % 60, 'sec'],
  ]
  return <>
    <dl className="christmas-countdown" aria-label="Time until Christmas in Beijing">
      {remaining.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{String(value).padStart(2, '0')}</dd></div>)}
    </dl>
    {awaiting && <p className="christmas-open-status" role="status">Checking the server for unlock…</p>}
  </>
}

function Present({ gift, unlocked, events }: { gift: Package; unlocked: boolean; events: ChristmasStore }) {
  const [wish, setWish] = useState<Wish | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState(false)
  const [reason, setReason] = useState('')
  const [reported, setReported] = useState(false)
  const [animate, setAnimate] = useState(false)
  async function unwrap() {
    if (!unlocked || busy) return
    setBusy(true)
    setError('')
    try {
      const contents = await events.open(gift.id)
      setAnimate(!gift.opened)
      setWish(contents)
    } catch (err) { setError(errorText(err)) }
    finally { setBusy(false) }
  }
  async function submitReport(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await events.report(gift.id, reason)
      setReported(true)
      setReport(false)
    } catch (err) { setError(errorText(err)) }
    finally { setBusy(false) }
  }

  return <li className={`christmas-present${animate ? ' is-unwrapped' : ''}`}>
    <GiftArt design={gift.design} />
    <div>
      <h3>{giftName(gift.design)}</h3>
      {!unlocked ? <p className="muted small">Locked until Christmas</p> : !wish ? <button type="button" className="btn-secondary"
        onClick={() => void unwrap()} disabled={busy}>{busy ? 'Opening…' : gift.opened ? 'Read wish' : 'Unwrap present'}</button> : <>
        <div className="christmas-reveal" aria-live="polite">
          <p className="christmas-wish">{wish.wish}</p>
          <p className="small">From <strong>{wish.sender_name}</strong></p>
        </div>
        {gift.reported || reported ? <p className="muted small">Reported to the class admins.</p>
          : <button type="button" className="link-btn" aria-expanded={report} onClick={() => { setError(''); setReport(!report) }}>
            {report ? 'Cancel report' : 'Report message'}
          </button>}
        {report && <form className="stack gap-sm" onSubmit={submitReport}>
          <label className="field"><span className="field-label">Reason for reporting</span>
            <textarea required maxLength={240} rows={2} value={reason} onChange={event => setReason(event.target.value)} />
          </label>
          <button className="btn-secondary" disabled={busy}>Send report</button>
        </form>}
      </>}
      {error && <p className="alert error" role="alert">{error}</p>}
    </div>
  </li>
}

function Moderation({ events }: { events: ChristmasStore }) {
  const [reports, setReports] = useState<Report[] | null>(null)
  const [error, setError] = useState('')
  async function load() {
    setError('')
    try { setReports(await events.moderation()) }
    catch (err) { setError(errorText(err)) }
  }
  return <details className="christmas-settings" onToggle={event => {
    if (event.currentTarget.open && reports === null) void load()
  }}>
    <summary>Review reported wishes</summary>
    <button type="button" className="link-btn" onClick={() => void load()}>Refresh reports</button>
    {error && <p role="alert" className="alert error">{error}</p>}
    {reports?.length === 0 && <p className="muted">No reports.</p>}
    {reports?.map(report => <article className="christmas-report" key={report.id}>
      <h3>{report.sender_name} → {report.recipient_name}</h3>
      <p className="christmas-wish">{report.wish}</p>
      <p><strong>Report reason</strong> {report.reason}</p>
      <p className="small muted">Sender account {report.sender_id ?? 'deleted'}<br />Recipient account {report.recipient_id}</p>
    </article>)}
  </details>
}

function SceneDialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  return <dialog ref={dialog} className="christmas-dialog" aria-labelledby="christmas-dialog-title"
    onCancel={event => { event.preventDefault(); close() }}>
    <div className="christmas-dialog-heading">
      <h2 id="christmas-dialog-title">{title}</h2>
      <button type="button" className="icon-btn quiet" aria-label="Close" onClick={close}><Icon name="close" /></button>
    </div>
    {children}
  </dialog>
}

export default function Christmas({ events, admin }: { events: ChristmasStore | null; admin: boolean }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [selection, setSelection] = useState<{ slot: number; id?: string } | null>(null)
  const [dialog, setDialog] = useState<'compose' | 'exchange' | 'star' | null>(null)
  const [draft, setDraft] = useState<GiftDraft>({ design: 'holly', wish: '' })
  const [edit, setEdit] = useState<(GiftDraft & { id: string }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [status, setStatus] = useState('')
  const revision = useRef(0)
  const state = snapshot?.state

  const refresh = useCallback(async () => {
    if (!events) return
    const request = ++revision.current
    try {
      const data = await events.state()
      if (request !== revision.current) return
      setSnapshot({ state: data, sampledAt: performance.now() })
      setLoadError('')
    } catch (err) { if (request === revision.current) setLoadError(errorText(err)) }
  }, [events])
  useEffect(() => {
    void refresh()
    const interval = window.setInterval(() => { if (!document.hidden) void refresh() }, 30000)
    const visible = () => { if (!document.hidden) void refresh() }
    document.addEventListener('visibilitychange', visible)
    return () => {
      revision.current++
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [refresh])

  const classmates = state?.directory.filter(person => !person.is_self) ?? []
  const ornaments = state?.ornaments ?? []
  const selected = selection?.slot ?? null
  const recipient = classmates.find(person => person.slot === selected && person.id === selection?.id)
  const ornament = ornaments.find(person => person.slot === selected)
  const sending = state?.participant?.active && !state.unlocked
  const receivedGifts = state?.inbox ?? []
  function openCompose(slot: number) {
    setSelection({ slot, id: classmates.find(person => person.slot === slot)?.id })
    view('compose')
  }
  function view(next: typeof dialog) {
    setStatus('')
    setActionError('')
    setDialog(next)
  }
  async function run(action: () => Promise<void>, message: string) {
    if (busy) return
    setBusy(true)
    setActionError('')
    setStatus('')
    try {
      await action()
      setStatus(message)
      await refresh()
    } catch (err) { setActionError(errorText(err)) }
    finally { setBusy(false) }
  }

  const close = () => {
    setDialog(null)
    setEdit(null)
  }
  const dialogTitle = dialog === 'exchange' ? 'Gift Exchange'
    : dialog === 'star' ? 'The Christmas star' : ornament ? ornament.display_name : 'Send a present'

  return <>
    <header className="christmas-menu">
      <Wordmark subtitle="" />
    </header>
    <div className="christmas-stage">
      <Tree ornaments={ornaments} gifts={receivedGifts}
        available={new Set(classmates.map(person => person.slot))}
        selected={dialog === 'compose' ? selected : null} select={openCompose}
        starOpen={dialog === 'star'} openStar={() => view('star')} />
      <a className="christmas-today" href="#/today">Go to Today <Icon name="arrow" size={18} /></a>
    </div>
    <footer className="christmas-menu-footer">
      <div className="christmas-timer">
        <p>Christmas · 25 Dec, Beijing time</p>
        <Countdown snapshot={snapshot} refresh={refresh} />
      </div>
      <div className="christmas-secondary">
        <button type="button" className="christmas-menu-button" onClick={() => view('exchange')}>Gift Exchange</button>
      </div>
    </footer>

    {dialog && <SceneDialog title={dialogTitle} close={close}>
      {status && <p className="alert ok" role="status">{status}</p>}
      {actionError && <p className="alert error" role="alert">{actionError}</p>}
      {loadError && <div className="alert error" role="alert">{loadError}
        <button type="button" className="link-btn" onClick={() => void refresh()}>Retry</button>
      </div>}
      {!events && <p className="muted">Connect Supabase to use the gift exchange.</p>}
      {events && !state && !loadError && <p className="muted" role="status">Loading the gift exchange…</p>}
      {dialog === 'star' && (state?.star_message ? <div className="christmas-star-card">
        <svg viewBox="0 0 96 78" aria-hidden="true">
          <path d="m48 6 7 17 19 2-14 12 4 19-16-10-16 10 4-19-14-12 19-2z" fill="#ffe6a2" />
          <path d="M7 64h13M13.5 57.5v13M75 14h12M81 8v12M76 60h11M81.5 54.5v11" stroke="#f7cca0" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <h3>A wish for the whole class</h3>
        <p>{state.star_message}</p>
      </div> : <p>A little surprise is tucked inside. Come back after midnight on Christmas Day, Beijing time.</p>)}

      {state && events && <>
        {dialog === 'compose' && (ornament?.is_self ? <p>This is your ornament.</p>
          : state.unlocked ? <p>Gift sending has closed.</p>
          : !state.participant ? <p>Ask a class administrator to link your account to an ornament.</p>
          : !sending || !recipient ? <p>Unavailable for gifts.</p>
          : <form className="stack" onSubmit={(event: FormEvent) => {
              event.preventDefault()
              void run(async () => {
                await events.send(recipient.id, draft.design, draft.wish)
                setDraft({ ...draft, wish: '' })
              }, 'Your present has been sent.')
            }}>
              <p className="muted small">Your name is revealed when they open the present.</p>
              <GiftFields draft={draft} change={setDraft} busy={busy} />
              <button className="btn-primary" disabled={busy || !draft.wish.trim()}>
                <Icon name="arrow" size={17} /> Send present
              </button>
            </form>)}
        {dialog === 'exchange' && <>
          <p className="muted small">{state.unlocked ? 'Open or reread your presents.' : 'Presents unlock at midnight on Christmas Day, Beijing time.'}</p>
          {!state.inbox.length ? <p>No presents have arrived yet.</p>
            : <ul className="christmas-present-list">{state.inbox.map(gift =>
              <Present key={gift.id} gift={gift} unlocked={state.unlocked} events={events} />)}</ul>}
          {state.sent.length > 0 && <details className="christmas-settings">
            <summary>Sent presents</summary>
            <ul className="christmas-sent">
              {state.sent.map(gift => <li key={gift.id}>
                <strong>To {gift.recipient_name} · {giftName(gift.design)}</strong>
                {!state.unlocked && edit?.id === gift.id ? <form className="stack" onSubmit={event => {
                  event.preventDefault()
                  void run(async () => {
                    await events.editSent(gift.id, edit.design, edit.wish)
                    setEdit(null)
                  }, 'Your changes have been saved.')
                }}>
                  <GiftFields draft={edit} change={value => setEdit({ id: gift.id, ...value })} busy={busy} />
                  <div className="form-actions">
                    <button className="btn-primary" disabled={busy || !edit.wish.trim()}>Save changes</button>
                    <button type="button" className="btn-secondary" disabled={busy} onClick={() => setEdit(null)}>Cancel</button>
                  </div>
                </form> : <>
                  <p className="christmas-wish">{gift.wish}</p>
                  {!state.unlocked && <div className="form-actions">
                    <button type="button" className="btn-secondary" disabled={busy} onClick={() => {
                      setStatus('')
                      setActionError('')
                      setEdit({ id: gift.id, design: gift.design, wish: gift.wish })
                    }}>Edit</button>
                    <button type="button" className="link-btn danger" disabled={busy} onClick={() => {
                      if (window.confirm(`Remove your present for ${gift.recipient_name}?`)) {
                        void run(() => events.removeSent(gift.id), 'Your present has been removed.')
                      }
                    }}>Remove</button>
                  </div>}
                </>}
              </li>)}
            </ul>
          </details>}
          {admin && <>
            <OrnamentRoster events={events} onChange={refresh} />
            <Moderation events={events} />
          </>}
        </>}
      </>}
    </SceneDialog>}
  </>
}
