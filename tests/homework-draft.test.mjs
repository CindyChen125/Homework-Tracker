import './typescript-loader.mjs'
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { transformSync } from 'esbuild'
import React from 'react'
import renderer, { act } from 'react-test-renderer'
import assert from 'node:assert/strict'
import test from 'node:test'

const storeUrl = new URL('../src/lib/store.ts', import.meta.url).href
registerHooks({
  resolve(specifier, context, next) {
    let resolved
    try { resolved = next(specifier, context) }
    catch (error) {
      if (!specifier.startsWith('.') || /\.[a-z]+$/i.test(specifier)) throw error
      resolved = next(`${specifier}.tsx`, context)
    }
    return resolved.url === storeUrl ? { url: 'test:draft-store', shortCircuit: true } : resolved
  },
  load(url, context, next) {
    if (url === 'test:draft-store') return { format: 'module', shortCircuit: true, source: 'export const store = globalThis.draftStore;' }
    if (url.endsWith('.tsx')) return { format: 'module', shortCircuit: true, source: transformSync(readFileSync(new URL(url), 'utf8'), { loader: 'tsx', jsx: 'automatic', format: 'esm' }).code }
    return next(url, context)
  },
})

const entries = new Map()
globalThis.localStorage = {
  getItem: key => entries.get(key) ?? null,
  setItem: (key, value) => entries.set(key, value),
  removeItem: key => entries.delete(key),
}
globalThis.window = { innerWidth: 1440, scrollTo() {} }
let addFails = false
const adds = []
const updates = []
globalThis.draftStore = {
  mode: 'local',
  add: async item => { if (addFails) throw Error('Network unavailable'); adds.push(item) },
  update: async (id, item) => updates.push({ id, item }),
}
const { default: Post } = await import('../src/pages/Post.tsx')
const { readHomeworkDraft } = await import('../src/lib/homework-draft.ts')
const fixture = (id = 'alice', items = []) => ({
  editor: true, user: { id, name: id, role: 'admin' }, timetable: [['Biology']], items,
  reload: async () => {}, signOut: async () => {},
})
const mount = async data => {
  let root
  await act(async () => { root = renderer.create(React.createElement(Post, { data })) })
  return root
}
const unmount = async root => act(async () => root.unmount())
const nodeText = node => typeof node === 'string' ? node : node.children.map(nodeText).join('')
const button = (root, label) => root.root.findAllByType('button').find(node => nodeText(node) === label)
const change = async (node, value) => act(async () => node.props.onChange({ target: { value } }))
const submit = async root => act(async () => root.root.findByType('form').props.onSubmit({ preventDefault() {} }))

const fill = async root => {
  await act(async () => button(root, 'Project').props.onClick())
  await act(async () => button(root, 'Biology').props.onClick())
  await change(root.root.findByProps({ placeholder: 'Group research project' }), 'Build a model')
  const dates = root.root.findAllByProps({ type: 'date' })
  await change(dates[0], '2026-11-20')
  await change(dates[1], '2026-12-10')
  await change(root.root.findByType('textarea'), 'Bring cardboard')
  await change(root.root.findByProps({ type: 'url' }), 'https://example.com/task')
}
const assertFields = root => {
  assert.equal(root.root.findByProps({ placeholder: 'Group research project' }).props.value, 'Build a model')
  assert.equal(button(root, 'Biology').props['aria-pressed'], true)
  assert.equal(root.root.findAllByProps({ type: 'date' })[0].props.value, '2026-11-20')
  assert.equal(root.root.findAllByProps({ type: 'date' })[1].props.value, '2026-12-10')
  assert.equal(root.root.findByType('textarea').props.value, 'Bring cardboard')
  assert.equal(root.root.findByProps({ type: 'url' }).props.value, 'https://example.com/task')
}

test('all fields restore after leaving, refreshing, and reopening the tab', async () => {
  entries.clear()
  let root = await mount(fixture())
  try { await fill(root) } finally { await unmount(root) }
  for (const returnVisit of ['route', 'refresh', 'new tab']) {
    root = await mount(fixture())
    try { assertFields(root); assert.ok(button(root, 'Discard Draft')) }
    finally { await unmount(root) }
  }
  assert.deepEqual(readHomeworkDraft('alice'), {
    type: 'project', subject: 'Biology', title: 'Build a model',
    assigned_date: '2026-11-20', due_date: '2026-12-10',
    notes: 'Bring cardboard', link: 'https://example.com/task',
  })
})

test('failed submission retains draft, successful submission clears it', async () => {
  entries.clear()
  addFails = true
  const root = await mount(fixture())
  try {
    await fill(root)
    await submit(root)
    assert.ok(readHomeworkDraft('alice'))
    assert.equal(adds.length, 0)
    addFails = false
    await submit(root)
    assert.equal(readHomeworkDraft('alice'), null)
    assert.equal(adds.at(-1).title, 'Build a model')
    assert.equal(button(root, 'Discard Draft'), undefined)
  } finally { addFails = false; await unmount(root) }
})

test('a saved item clears its draft even if refreshing the board fails', async () => {
  entries.clear()
  const root = await mount({ ...fixture(), reload: async () => { throw Error('No connection') } })
  try {
    await fill(root)
    await submit(root)
    assert.equal(readHomeworkDraft('alice'), null)
    assert.equal(root.root.findByProps({ placeholder: 'Group research project' }).props.value, '')
    assert.ok(root.root.findAllByProps({ className: 'alert error' }).some(node => node.children.join('').includes('Homework was saved')))
  } finally { await unmount(root) }
})

test('discard requires confirmation and resets the form', async () => {
  entries.clear()
  const root = await mount(fixture())
  try {
    await fill(root)
    globalThis.confirm = () => false
    await act(async () => button(root, 'Discard Draft').props.onClick())
    assert.ok(readHomeworkDraft('alice'))
    globalThis.confirm = () => true
    await act(async () => button(root, 'Discard Draft').props.onClick())
    assert.equal(readHomeworkDraft('alice'), null)
    assert.equal(root.root.findByProps({ placeholder: 'Worksheet 3.2, #1–20' }).props.value, '')
    assert.equal(button(root, 'Discard Draft'), undefined)
  } finally { await unmount(root); delete globalThis.confirm }
})

test('drafts are scoped to the signed-in account', async () => {
  entries.clear()
  let root = await mount(fixture('alice'))
  try { await fill(root) } finally { await unmount(root) }
  root = await mount(fixture('bob'))
  try {
    assert.equal(root.root.findByProps({ placeholder: 'Worksheet 3.2, #1–20' }).props.value, '')
    assert.equal(button(root, 'Discard Draft'), undefined)
    await change(root.root.findByProps({ placeholder: 'Worksheet 3.2, #1–20' }), 'Bob homework')
  } finally { await unmount(root) }
  assert.equal(readHomeworkDraft('alice').title, 'Build a model')
  assert.equal(readHomeworkDraft('bob').title, 'Bob homework')
})

test('editing existing homework leaves the new-item draft intact', async () => {
  entries.clear()
  const existing = { id: 'old', type: 'daily', subject: 'Biology', title: 'Old task', assigned_date: '2026-11-20', due_date: '2099-12-10', notes: null, link: null }
  const root = await mount(fixture('alice', [existing]))
  try {
    await fill(root)
    await act(async () => root.root.findByProps({ 'aria-label': 'Edit Old task' }).props.onClick())
    await change(root.root.findByProps({ placeholder: 'Worksheet 3.2, #1–20' }), 'Changed old task')
    assert.equal(readHomeworkDraft('alice').title, 'Build a model')
    await act(async () => button(root, 'Cancel').props.onClick())
    assertFields(root)
    await act(async () => root.root.findByProps({ 'aria-label': 'Edit Old task' }).props.onClick())
    await submit(root)
    assert.equal(updates.at(-1).item.title, 'Old task')
    assert.equal(readHomeworkDraft('alice').title, 'Build a model')
    assertFields(root)
  } finally { await unmount(root) }
})
