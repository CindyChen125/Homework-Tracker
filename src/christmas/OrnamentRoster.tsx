import { useState, type FormEvent } from 'react'
import type { ChristmasStore, OrnamentLink } from './api'

export default function OrnamentRoster({ events, onChange }: { events: ChristmasStore; onChange: () => Promise<void> }) {
  const [rows, setRows] = useState<OrnamentLink[]>([])
  const [slot, setSlot] = useState(0)
  const [account, setAccount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const selected = rows.find(row => row.slot === slot)

  async function load() {
    setBusy(true)
    setError('')
    try { setRows(await events.roster()) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  function choose(value: number) {
    setSlot(value)
    setAccount(rows.find(row => row.slot === value)?.account_id ?? '')
    setError('')
    setNotice('')
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!selected || busy) return
    const next = account.trim() || null
    if (selected.account_id && selected.account_id !== next &&
        !window.confirm(`Change the account linked to ${selected.display_name}?`)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await events.linkOrnament(selected.slot, next)
      setRows(await events.roster())
      setNotice(next ? 'Account linked.' : 'Account unlinked.')
      await onChange()
    } catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  return <details className="christmas-settings" onToggle={event => {
    if (event.currentTarget.open && !rows.length && !busy) void load()
  }}>
    <summary>Manage ornament accounts</summary>
    {error && <p className="alert error" role="alert">{error}</p>}
    {notice && <p className="alert ok" role="status">{notice}</p>}
    {!rows.length && !busy && <button type="button" className="link-btn" onClick={() => void load()}>Load roster</button>}
    {!rows.length && busy && <p role="status">Loading roster…</p>}
    {!!rows.length && <form className="stack" onSubmit={save}>
      <label className="field"><span className="field-label">Ornament</span>
        <select required disabled={busy} value={slot || ''} onChange={event => choose(Number(event.target.value))}>
          <option value="">Choose an ornament</option>
          {rows.map(row => <option key={row.slot} value={row.slot}>
            {row.display_name} · {row.account_id ? 'Linked' : 'Unlinked'}
          </option>)}
        </select>
      </label>
      {selected && <>
        <label className="field"><span className="field-label">Verified account ID</span>
          <input value={account} disabled={busy} aria-describedby="ornament-account-help"
            pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"
            onChange={event => setAccount(event.target.value)} />
        </label>
        <p className="small muted" id="ornament-account-help">Copy the account UUID from Supabase Authentication after verifying the classmate. Leave it blank to unlink.</p>
        <button className="btn-secondary" disabled={busy || account.trim().toLowerCase() === (selected.account_id ?? '')}>Save account link</button>
      </>}
    </form>}
  </details>
}
