import { useState } from 'react'
import Icon from '../../components/Icon'
import { matchesSearch } from '../catalog'
import { Markdown, PracticeList } from '../Markdown'
import StudyUnits from '../StudyUnits'
import { passages, type LiteraryPassage, type LiteraryToolkit } from './passages'

const passageHref = (id: string) => '#/study-hub?' + new URLSearchParams({ subject: 'english', unit: id })

function StudyList({ items }: { items: string[] }) {
  return <ul className="study-concepts">
    {items.map((item, index) => <li key={index}><Markdown>{item}</Markdown></li>)}
  </ul>
}

function PassageLesson({ passage }: { passage: LiteraryPassage }) {
  const { poem } = passage
  return <>
    <p className="study-summary">Focus on {passage.skills[0].toLowerCase()}. Also covers {passage.skills.slice(1).map(skill => skill.toLowerCase()).join(', ')}.</p>
    {poem && <section>
      <h3>The poem</h3>
      <p className="muted">↪ marks an enjambed line, where the sentence continues onto the next line.</p>
      <div className="study-poem">
        {poem.map((stanza, index) => <ol
          className="study-stanza" key={index}
          start={1 + poem.slice(0, index).reduce((count, lines) => count + lines.length, 0)}
        >
          {stanza.map((line, lineIndex) => <li key={lineIndex}>{line}{!/[.,;:!?—]$/.test(line.trim()) && <span className="study-poem-mark"> ↪</span>}</li>)}
        </ol>)}
      </div>
    </section>}
    <section>
      <h3>{passage.plotTitle ?? 'The story'}</h3>
      <StudyList items={passage.plot.map(step => '**' + step.stage + '** — ' + step.text)} />
    </section>
    <section className="study-worked study-english-notes">
      <h3>{passage.focus.skill}</h3>
      {passage.focus.intro.map(text => <Markdown key={text}>{text}</Markdown>)}
      {passage.focus.sections.map(part => <div key={part.label}>
        <h4>{part.label}</h4>
        <StudyList items={part.items} />
      </div>)}
    </section>
    <section className="study-english-notes">
      <h3>Mixing the skills</h3>
      {passage.mix.map(skill => <div key={skill.skill}>
        <h4>{skill.skill}</h4>
        <Markdown>{skill.text}</Markdown>
      </div>)}
    </section>
    <section className="study-english-notes">
      <h3>Key quotes and what they show</h3>
      {passage.quotes.map(quote => <figure className="study-english-quote" key={quote.quote}>
        <blockquote><Markdown>{'“' + quote.quote + '”'}</Markdown></blockquote>
        <figcaption><Markdown>{quote.note}</Markdown></figcaption>
      </figure>)}
    </section>
    <section>
      <h3>Themes</h3>
      <StudyList items={passage.themes} />
    </section>
    <section>
      <h3>{passage.charactersTitle ?? 'Key characters'}</h3>
      <StudyList items={passage.characters} />
    </section>
    <section className="study-worked study-english-notes">
      <h3>Model paragraph</h3>
      <Markdown>{'**' + passage.model.prompt + '**'}</Markdown>
      <Markdown>{passage.model.text}</Markdown>
      <p className="muted">{passage.model.labels}</p>
    </section>
    <section>
      <h3>Common mistakes</h3>
      <StudyList items={passage.mistakes} />
    </section>
    <section>
      <h3>Practice questions</h3>
      <PracticeList questions={passage.questions.map(({ skill, q, a }) => ['**' + skill + '**\n\n' + q, a])} />
    </section>
  </>
}

function ToolkitLesson({ toolkit }: { toolkit: LiteraryToolkit }) {
  return <>
    <p className="study-summary">{toolkit.intro}</p>
    <section className="study-skill-table-section">
      <h3 id="study-skill-map">Skill × text map</h3>
      <p className="muted">Highlighted cells show each text’s main focus.</p>
      <div className="study-skill-table" role="region" aria-labelledby="study-skill-map" tabIndex={0}>
        <table>
          <thead><tr>{toolkit.table.head.map(title => <th scope="col" key={title}>{title}</th>)}</tr></thead>
          <tbody>{toolkit.table.rows.map(([heading, ...cells]) => <tr key={heading[0]}>
            <th scope="row">{heading[0]}</th>
            {cells.map(([text, focused], index) => <td className={focused ? 'study-skill-focus' : undefined} key={index}>{text}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </section>
    <section className="study-english-notes">
      <h3>Literary skills</h3>
      {toolkit.skillCards.map(skill => <div key={skill.name}>
        <h4>{skill.name}</h4>
        <Markdown>{skill.def}</Markdown>
        <StudyList items={skill.spot} />
        <Markdown>{'**Why it matters** — ' + skill.effect}</Markdown>
      </div>)}
    </section>
    <section>
      <h3>Sentence starters for analysis</h3>
      <StudyList items={toolkit.starters} />
    </section>
  </>
}

export default function EnglishStudy({ passageId }: { passageId: string | null }) {
  const [search, setSearch] = useState('')
  const current = passages.find(passage => passage.id === passageId) ?? passages[0]
  const term = search.trim()
  const results = term ? passages.filter(passage =>
    matchesSearch(term, JSON.stringify(passage).replace(/\*+/g, ''))) : []

  return <>
    <p className="lead">Revise key passages, compare literary skills across texts and test yourself with practice questions.</p>
    <div className="study-toolbar">
      <label className="field"><span className="field-label">Search English</span>
        <input type="search" placeholder="Try “diction” or “enjambment”" value={search}
          onChange={e => setSearch(e.target.value)} />
      </label>
    </div>
    {term ? <section className="study-results">
      <h2>Search results</h2>
      {!results.length && <p className="empty">No matches for “{term}”. Try a shorter term.</p>}
      {results.map(passage => <a className="study-topic-row" key={passage.id} href={passageHref(passage.id)}
        onClick={() => setSearch('')}>
        <span><strong>{passage.title}</strong><small>{passage.author}</small></span>
        <Icon name="right" size={16} />
      </a>)}
    </section> : <div className="study-layout">
      <StudyUnits subject="English" grade="Grade 8" label="Passage" current={current.id} units={passages} href={passageHref} />
      <article className="study-paper" key={current.id}>
        <h2>{current.title}</h2>
        <p className="study-english-byline muted">{current.author}</p>
        {current.type === 'toolkit' ? <ToolkitLesson toolkit={current} /> : <PassageLesson passage={current} />}
      </article>
    </div>}
  </>
}
