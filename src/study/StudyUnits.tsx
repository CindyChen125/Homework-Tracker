import Icon from '../components/Icon'

interface StudyUnitsProps {
  subject: string
  grade: string
  label: string
  current: string
  units: { id: string; title: string }[]
  href: (id: string) => string
}

export default function StudyUnits({ subject, grade, label, current, units, href }: StudyUnitsProps) {
  return <nav className="study-units" aria-label={subject + ' ' + label.toLowerCase() + 's'}>
    <div className="study-unit-heading">
      <Icon name="book" size={19} /><h2>{subject}</h2><span>{grade}</span>
    </div>
    <label className="field study-unit-select"><span className="field-label">{label}</span>
      <select value={current} onChange={e => { location.hash = href(e.target.value) }}>
        {units.map(unit => <option key={unit.id} value={unit.id}>{unit.title}</option>)}
      </select>
    </label>
    <ul className="study-unit-list">{units.map(unit => <li key={unit.id}>
      <a href={href(unit.id)} aria-current={unit.id === current ? 'location' : undefined}>{unit.title}</a>
    </li>)}</ul>
  </nav>
}
