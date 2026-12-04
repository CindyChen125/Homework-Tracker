import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import { TopBar } from '../components/ui'
import { canEdit, store, type Account } from '../lib/store'
import { matchesSearch, subjects, topicHref, topics } from '../study/catalog'
import { Markdown, PracticeList } from '../study/Markdown'
import ResourceEditor, { groupLabel } from '../study/ResourceEditor'
import type { SimulationId, StudyResource, Topic } from '../study/types'
import '../study/study.css'

const route = '#/study-hub'
const Simulations = lazy(() => import('../study/Simulations'))
const readLocation = () => new URLSearchParams(location.hash.split('?')[1] ?? '')
const unitHref = (subject: string, unit: string) => route + '?' + new URLSearchParams({ subject, unit })

function TopicLesson({ topic }: { topic: Topic }) {
  return <>
    <p className="study-summary">{topic.summary}</p>
    <section>
      <h3>Key concepts</h3>
      <ul className="study-concepts">{topic.concepts.map(concept => <li key={concept}><Markdown>{concept}</Markdown></li>)}</ul>
    </section>
    {topic.formulas && <section>
      <h3>Formulas</h3>
      <div className="study-formulas">{topic.formulas.map(formula => <Markdown key={formula}>{'$$\n' + formula + '\n$$'}</Markdown>)}</div>
    </section>}
    {topic.simulation && <SimulationPanel simulation={topic.simulation} />}
    <section className="study-worked">
      <h3>Worked example</h3>
      <Markdown>{topic.example}</Markdown>
    </section>
    <section>
      <h3>Common mistakes</h3>
      <ul className="study-concepts">{topic.mistakes.map(mistake => <li key={mistake}><Markdown>{mistake}</Markdown></li>)}</ul>
    </section>
    <section>
      <h3>Practice questions</h3>
      <PracticeList questions={topic.practice} />
    </section>
    {topic.links?.length ? <section>
      <h3>Further resources</h3>
      <ul className="study-links">{topic.links.map(link => <li key={link.url}>
        <a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>
      </li>)}</ul>
    </section> : null}
  </>
}

const simulationTitles: Record<SimulationId, string> = {
  motion: 'Distance–time graph',
  rays: 'Reflection and refraction',
  images: 'Ray diagrams for lenses and mirrors',
  waves: 'Sound wave explorer',
  circuit: 'Ohm’s law circuit',
  buoyancy: 'Float or sink',
}

function SimulationPanel({ simulation }: { simulation: SimulationId }) {
  const [opened, setOpened] = useState(false)
  return <details className="study-lab" onToggle={event => {
    if (event.currentTarget.open) setOpened(true)
  }}>
    <summary><strong>{simulationTitles[simulation]}</strong><span>Interactive simulation</span></summary>
    {opened && <Suspense fallback={<p className="muted" role="status">Loading simulation…</p>}>
      <Simulations simulation={simulation} />
    </Suspense>}
  </details>
}

export default function StudyHub({ user }: { user: Account }) {
  const [params, setParams] = useState(readLocation)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [resources, setResources] = useState<StudyResource[]>([])
  const [status, setStatus] = useState({ loading: true, error: '' })
  const [editing, setEditing] = useState<StudyResource | 'new' | null>(null)
  const [deleting, setDeleting] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const loadVersion = useRef(0)
  const destination = useRef<HTMLDetailsElement>(null)
  const sharedStore = store.study
  const editor = canEdit(user)
  const admin = user.role === 'admin'

  const reload = useCallback(async () => {
    const version = ++loadVersion.current
    setStatus({ loading: true, error: '' })
    try {
      const rows = sharedStore ? await sharedStore.list() : []
      if (version === loadVersion.current) {
        setResources(rows)
        setStatus({ loading: false, error: '' })
      }
    } catch (err) {
      if (version === loadVersion.current) {
        setStatus({ loading: false, error: err instanceof Error ? err.message : 'Could not load shared resources.' })
      }
    }
  }, [sharedStore])

  useEffect(() => {
    void reload()
    return () => { loadVersion.current++ }
  }, [reload])
  useEffect(() => {
    const change = () => {
      setParams(readLocation())
      setEditing(null)
      setActionError('')
      setNotice('')
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  const subject = subjects.find(s => s.id === (filter || params.get('subject'))) ?? subjects[0]
  const unit = subject.units.find(u => u.id === params.get('unit')) ?? subject.units[0]
  const entry = topics.find(t => t.subject === subject && t.unit === unit && t.topic.id === params.get('topic'))
  const activeResource = params.get('resource')
  const locationKey = params.toString()
  useEffect(() => {
    if (!locationKey || activeResource) return
    window.scrollTo(0, 0)
  }, [locationKey, activeResource])
  useEffect(() => {
    if (activeResource && !status.loading) destination.current?.scrollIntoView({ block: 'start' })
  }, [activeResource, status.loading])
  const available = topics.filter(t => !filter || t.subject.id === filter)
  const term = search.trim()
  const topicResults = term ? available.filter(({ subject, unit, topic }) =>
    matchesSearch(term, subject.title, unit.title, topic.title, topic.summary, ...topic.concepts,
      ...topic.mistakes, ...(topic.formulas ?? []), topic.example, ...topic.practice.flat())) : []
  const topicResources = entry ? resources.filter(r =>
    r.subject_id === subject.id && r.unit_id === unit.id && r.topic_id === entry.topic.id) : []
  const resourceResults = term ? resources.flatMap(resource => {
    const location = available.find(t => t.subject.id === resource.subject_id &&
      t.unit.id === resource.unit_id && t.topic.id === resource.topic_id)
    return location && matchesSearch(term, resource.title, location.topic.title, resource.body, ...resource.practice.flat())
      ? [{ resource, location }] : []
  }) : []

  function clearSearch() {
    setSearch('')
  }

  function selectTopic(subjectId: string) {
    if (filter && filter !== subjectId) setFilter('')
    clearSearch()
  }

  async function remove(resource: StudyResource) {
    if (!sharedStore || deleting || !window.confirm('Delete “' + resource.title + '”?')) return
    setDeleting(resource.id)
    setActionError('')
    setNotice('')
    try {
      await sharedStore.remove(resource.id)
      setResources(rows => rows.filter(row => row.id !== resource.id))
      if (editing && editing !== 'new' && editing.id === resource.id) setEditing(null)
      setNotice('Resource deleted.')
      void reload()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete this resource.')
    } finally {
      setDeleting('')
    }
  }

  return <>
    <TopBar user={user} />
    <header className="page-head"><div className="page-head-text"><h1>Study Hub</h1></div></header>
    <p className="lead">Revise key ideas, work through questions and experiment with interactive physics models.</p>
    <div className="study-toolbar">
      <label className="field"><span className="field-label">Search Study Hub</span>
        <input type="search" placeholder="Try “refraction” or “Ohm’s law”" value={search}
          onChange={e => setSearch(e.target.value)} />
      </label>
      <label className="field"><span className="field-label">Subject</span>
        <select value={filter} onChange={e => { setFilter(e.target.value); setEditing(null) }}>
          <option value="">All subjects</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
      </label>
    </div>

    {term ? <section className="study-results">
      <h2>Search results</h2>
      {!topicResults.length && !resourceResults.length && !status.loading && <p className="empty">No matches for “{term}”. Try a shorter term or another subject.</p>}
      {topicResults.map(result => <a className="study-topic-row" key={topicHref(result)} href={topicHref(result)}
        onClick={() => selectTopic(result.subject.id)}>
        <span><strong>{result.topic.title}</strong><small>{result.subject.title} · {result.unit.title}</small></span>
        <Icon name="right" size={16} />
      </a>)}
      {resourceResults.map(({ resource, location }) => <a className="study-topic-row" key={resource.id}
        href={topicHref(location) + '&resource=' + resource.id} onClick={() => selectTopic(location.subject.id)}>
        <span><strong>{resource.title}</strong><small>Shared resource · {location.topic.title}</small></span>
        <Icon name="right" size={16} />
      </a>)}
      {status.loading && <p className="muted" role="status">Searching shared resources…</p>}
      {status.error && <p className="alert error" role="alert">{status.error}</p>}
    </section> : <div className="study-layout">
      <nav className="study-units" aria-label={subject.title + ' units'}>
        <div className="study-unit-heading"><Icon name="book" size={19} /><h2>{subject.title}</h2>
          {subject.id === 'physics' && <span>Grades 6–9</span>}
        </div>
        <label className="field study-unit-select"><span className="field-label">Unit</span>
          <select value={unit.id} onChange={e => { location.hash = unitHref(subject.id, e.target.value) }}>
            {subject.units.map(u => <option key={u.id} value={u.id}>{u.title}</option>)}
          </select>
        </label>
        <ul className="study-unit-list">{subject.units.map(u => <li key={u.id}>
          <a href={unitHref(subject.id, u.id)} aria-current={u === unit ? 'location' : undefined}>{u.title}</a>
        </li>)}</ul>
      </nav>

      {entry ? <article className="study-paper" key={entry.topic.id}>
        <nav className="study-breadcrumb" aria-label="Topic location">
          <a href={unitHref(subject.id, unit.id)}><Icon name="left" size={15} />{unit.title}</a>
        </nav>
        <h2>{entry.topic.title}</h2>
        <TopicLesson topic={entry.topic} />
        <section className="study-shared" aria-labelledby="shared-study-heading">
          <div className="study-shared-heading">
            <h3 id="shared-study-heading">Shared resources</h3>
            {editor && sharedStore && !status.error && !editing && <button className="btn-secondary" onClick={() => {
              setNotice(''); setEditing('new')
            }}><Icon name="plus" size={16} /> Add resource</button>}
          </div>
          {status.loading && <p className="muted" role="status">Loading shared resources…</p>}
          {status.error && <div className="alert error" role="alert">{status.error}
            <button className="link-btn" onClick={() => void reload()}>Retry</button>
          </div>}
          {actionError && <p className="alert error" role="alert">{actionError}</p>}
          {notice && <p className="alert ok" role="status">{notice}</p>}
          {!status.loading && !status.error && !topicResources.length && !editing && <p className="muted">No shared resources for this topic yet.</p>}
          {editing && sharedStore && editor && <ResourceEditor key={editing === 'new' ? 'new' : editing.id}
            id={editing === 'new' ? undefined : editing.id} user={user} store={sharedStore}
            canChangeGroup={editing === 'new' || admin || editing.author_id === user.id}
            initial={editing === 'new' ? {
              subject_id: subject.id, unit_id: unit.id, topic_id: entry.topic.id, class_group: 'all', title: '', body: '', practice: [],
            } : {
              subject_id: editing.subject_id, unit_id: editing.unit_id, topic_id: editing.topic_id,
              class_group: editing.class_group, title: editing.title, body: editing.body, practice: editing.practice,
            }}
            onClose={() => setEditing(null)} onSaved={() => {
              setEditing(null); setNotice('Resource saved.'); void reload()
            }} />}
          {topicResources.map(resource => <details className="study-resource" key={resource.id}
            open={resource.id === activeResource ? true : undefined}
            ref={resource.id === activeResource ? destination : undefined}>
            <summary><strong>{resource.title}</strong><span>{groupLabel(resource.class_group)}</span></summary>
            <div className="study-resource-body">
              <Markdown>{resource.body}</Markdown>
              {resource.practice.length > 0 && <PracticeList questions={resource.practice} />}
              {editor && <div className="study-actions">
                <button className="link-btn" onClick={() => { setNotice(''); setEditing(resource) }}>Edit</button>
                {(admin || resource.author_id === user.id) && <button className="link-btn danger" disabled={!!deleting}
                  onClick={() => void remove(resource)}>{deleting === resource.id ? 'Deleting…' : 'Delete'}</button>}
              </div>}
            </div>
          </details>)}
        </section>
        <nav className="study-next" aria-label="Topics in this unit">
          {topics.filter(t => t.unit === unit && t !== entry).map(t =>
            <a className="link-btn" key={t.topic.id} href={topicHref(t)}>{t.topic.title}<Icon name="arrow" size={16} /></a>)}
        </nav>
      </article> : <section className="study-paper study-unit-overview">
        <h2>{unit.title}</h2>
        <div className="study-topic-list">
          {topics.filter(t => t.unit === unit).map(result => (
            <a href={topicHref(result)} className="study-topic-row" key={result.topic.id}>
              <span>
                <strong>{result.topic.title}</strong>
                <small>{result.topic.summary}</small>
                {result.topic.simulation && <small className="study-interactive-label">{simulationTitles[result.topic.simulation]} · Simulation</small>}
              </span>
              <Icon name="right" size={17} />
            </a>
          ))}
        </div>
      </section>}
    </div>}
  </>
}
