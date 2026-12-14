import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'

test('Christmas RPCs keep locked gifts private and enforce eligibility, limits and reporting', async () => {
  const db = new PGlite()
  const id = i => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`
  const now = value => db.exec(`create or replace function christmas_2026.event_now()
    returns timestamptz language sql volatile set search_path = '' as $$ select timestamptz '${value}' $$`)
  async function as(i, fn) {
    await db.exec('begin; set local role ' + (i ? 'authenticated' : 'anon'))
    try {
      await db.query("select set_config('request.jwt.claim.sub',$1,true)", [i ? id(i) : ''])
      const result = await fn()
      await db.exec('commit')
      return result
    } catch (error) { await db.exec('rollback'); throw error }
  }
  const call = async (name, args = []) => (await db.query(
    `select public.christmas_2026_${name}(${args.map((_, i) => '$' + (i + 1)).join(',')}) as value`, args,
  )).rows[0].value

  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create table public.profiles (id uuid primary key, role text, ec_class text, ee_class text, math_class text);
      create function public.my_role() returns text language sql stable security definer set search_path = '' as $$
        select coalesce((select role from public.profiles where id = auth.uid()), 'reader') $$;
      grant usage on schema auth, public to anon, authenticated;
    `)
    await db.exec(readFileSync(new URL('../supabase/migrations/20261205120000_christmas_event.sql', import.meta.url), 'utf8'))
    for (let i = 1; i <= 15; i++) {
      await db.query('insert into auth.users values ($1)', [id(i)])
      await db.query("insert into public.profiles values ($1,$2,'EC(H)','EE(H)','Math(S)')", [id(i), i === 4 ? 'admin' : 'reader'])
      if (i !== 3) await db.query('insert into christmas_2026.roster values ($1)', [id(i)])
    }
    await now('2026-12-24 15:59:59.999999+00')
    await assert.rejects(as(0, () => call('state')), /permission denied/)
    await assert.rejects(as(3, () => call('state')), /not on the Christmas event roster/)
    await assert.rejects(as(3, () => call('participate', [true, 'Guest'])), /not on the Christmas event roster/)
    await assert.rejects(as(1, () => db.query('select * from christmas_2026.gifts')), /permission denied/)
    await assert.rejects(as(2, () => db.query('select * from christmas_2026.participants')), /permission denied/)
    assert.deepEqual((await as(1, () => call('state'))).directory, [])
    await assert.rejects(as(1, () => call('participate', [true, 'sample@example.test'])), /display name/)
    for (const i of [1,2,5,6,7,8,9,10,11,12,13,14,15]) {
      await as(i, () => call('participate', [true, i === 1 ? 'Sender' : `Classmate ${i}`]))
    }
    const directory = (await as(1, () => call('state'))).directory
    assert.equal(directory.length, 12)
    assert.deepEqual(Object.keys(directory[0]).sort(), ['display_name', 'id'])
    assert.ok(directory.every(p => p.id !== id(Number(p.display_name.split(' ')[1]))))
    const recipient = n => directory.find(p => p.display_name === `Classmate ${n}`).id
    await assert.rejects(as(1, () => call('send', [recipient(2), 'star', 'X'.repeat(281)])), /280/)
    await as(1, () => call('send', [recipient(2), 'star', '有你的鼓励真好！']))
    await assert.rejects(as(1, () => call('send', [recipient(2), 'star', 'Another'])), /already sent/)
    for (const i of [5,6,7,8,9,10,11,12,13]) await as(1, () => call('send', [recipient(i), 'snow', 'Happy Christmas']))
    await assert.rejects(as(1, () => call('send', [recipient(14), 'star', 'Eleventh'])), /all 10/)
    await as(2, () => call('participate', [false, '']))
    assert.ok(!(await as(1, () => call('state'))).directory.some(p => p.id === recipient(2)))
    const state = await as(2, () => call('state'))
    assert.equal(state.unlocked, false)
    assert.deepEqual(Object.keys(state.inbox[0]).sort(), ['design','id','opened','reported'])
    const gift = state.inbox[0].id
    assert.equal((await as(1, () => call('state'))).sent.find(p => p.id === gift).wish, '有你的鼓励真好！')
    assert.deepEqual((await as(15, () => call('state'))).inbox, [])
    await assert.rejects(as(2, () => call('open', [gift])), /still locked/)
    await assert.rejects(as(4, () => call('open', [gift])), /still locked/)
    await assert.rejects(as(2, () => call('report', [gift,'Fixture reason'])), /Open your present/)
    assert.deepEqual(await as(4, () => call('moderation')), [])
    await now('2026-12-24 16:00:00+00')
    assert.equal((await as(2, () => call('state'))).unlocked, true)
    for (const i of [1,4,15]) await assert.rejects(as(i, () => call('open', [gift])), /unavailable/)
    assert.deepEqual(await as(2, () => call('open', [gift])), { sender_name:'Sender', wish:'有你的鼓励真好！' })
    await assert.rejects(as(1, () => call('send', [recipient(14), 'star', 'Too late'])), /sending has closed/)
    assert.equal((await as(2, () => call('state'))).inbox[0].opened, true)
    await as(2, () => call('report', [gift, 'Fixture reason']))
    await assert.rejects(as(1, () => call('moderation')), /Administrator/)
    assert.equal((await as(4, () => call('moderation')))[0].reason, 'Fixture reason')
    await now('2027-01-01 00:00:00+00')
    assert.equal((await as(2, () => call('open', [gift]))).sender_name, 'Sender')
    await assert.rejects(as(2, () => db.query('select * from christmas_2026.gifts')), /permission denied/)

    await db.exec(readFileSync(new URL('../supabase/migrations/20261205140000_christmas_roster.sql', import.meta.url), 'utf8'))
    await now('2026-12-24 15:59:59.999999+00')
    const roster = await as(4, () => call('roster'))
    assert.equal(roster.length, 28)
    assert.ok(roster.every(row => row.account_id === null))
    assert.equal(roster[1].display_name, 'Ornament 2')
    assert.equal(roster[15].display_name, 'Ornament 16')
    await assert.rejects(as(0, () => call('roster')), /permission denied/)
    await assert.rejects(as(1, () => call('roster')), /Administrator/)
    await assert.rejects(as(1, () => call('link_ornament', [1, id(1)])), /Administrator/)
    await assert.rejects(as(4, () => call('link_ornament', [1, id(100)])), /does not exist/)
    await as(4, () => call('link_ornament', [1, id(1)]))
    await as(4, () => call('link_ornament', [2, id(2)]))
    await as(4, () => call('link_ornament', [28, id(15)]))
    await assert.rejects(as(4, () => call('link_ornament', [3, id(1)])), /already linked/)
    assert.deepEqual((await as(1, () => call('state'))).participant, { display_name:'Ornament 1', active:true })
    assert.deepEqual((await as(2, () => call('state'))).participant, { display_name:'Ornament 2', active:false })
    let people = (await as(1, () => call('state'))).directory
    assert.deepEqual(people.map(p => [p.display_name,p.slot,p.is_self]), [['Ornament 1',1,true],['Ornament 28',28,false]])
    await as(2, () => call('participate', [true,'Ignored legacy name']))
    people = (await as(1, () => call('state'))).directory
    assert.deepEqual(people.map(p => p.slot), [1,2,28])
    assert.equal((await as(15, () => call('state'))).directory[1].id, people[1].id)
    assert.deepEqual(Object.keys(people[1]).sort(), ['display_name','id','is_self','slot'])
    await as(15, () => call('send', [people[1].id,'holly','A fixed-slot gift']))
    const mappedGift = (await as(2, () => call('state'))).inbox.find(p => p.id !== gift).id
    await as(4, () => call('link_ornament', [2, id(3)]))
    await assert.rejects(as(15, () => call('send', [people[1].id,'holly','Stale recipient'])), /not accepting/)
    assert.deepEqual((await as(3, () => call('state'))).inbox, [])
    await assert.rejects(as(2, () => db.query('select * from christmas_2026.ornaments')), /permission denied/)
    await now('2026-12-24 16:00:00+00')
    assert.equal((await as(2, () => call('open', [mappedGift]))).sender_name, 'Ornament 28')
    assert.equal((await as(2, () => call('open', [gift]))).sender_name, 'Sender')

    await db.exec(readFileSync(new URL('../supabase/migrations/20261205160000_christmas_scene.sql', import.meta.url), 'utf8'))
    await now('2026-12-24 15:59:59.999999+00')
    const scene = await as(1, () => call('state'))
    assert.equal(scene.ornaments.length, 28)
    assert.deepEqual(Object.keys(scene.ornaments[1]).sort(), ['display_name', 'is_self', 'slot'])
    assert.equal(scene.star_message, null)
    assert.ok(!scene.directory.some(person => person.slot === 2))
    await db.exec(readFileSync(new URL('../supabase/migrations/20261206120000_christmas_teacher_ornament.sql', import.meta.url), 'utf8'))
    const expandedScene = await as(1, () => call('state'))
    assert.deepEqual(expandedScene.ornaments.slice(0, 28), scene.ornaments)
    assert.deepEqual(expandedScene.ornaments[28], { slot: 29, display_name: 'Ornament 29', is_self: false })
    assert.ok(!expandedScene.directory.some(person => person.slot === 29))
    assert.equal((await as(4, () => call('roster')))[28].account_id, null)
    await as(4, () => call('link_ornament', [29, id(14)]))
    assert.equal((await as(14, () => call('state'))).participant.display_name, 'Ornament 29')
    await as(3, () => call('participate', [true, 'Ignored']))
    const to = (await as(1, () => call('state'))).directory.find(person => person.slot === 2).id
    for (let i = 0; i < 12; i++) await as(1, () => call('send', [to, 'snow', `Gift ${i}`]))
    const locked = await as(3, () => call('state'))
    assert.equal(locked.inbox.length, 12)
    assert.deepEqual(Object.keys(locked.inbox[0]).sort(), ['design','id','opened','reported'])
    await assert.rejects(as(3, () => call('open', [locked.inbox[0].id])), /still locked/)

    await as(4, () => call('link_ornament', [18, id(2)]))
    await as(2, () => call('participate', [false, '']))
    assert.equal((await as(2, () => call('state'))).participant.active, false)
    await as(4, () => call('link_ornament', [19, id(4)]))
    assert.equal((await as(4, () => call('state'))).participant.active, false)
    const beforeBackfill = await as(1, () => call('state'))
    assert.ok(!beforeBackfill.directory.some(p => p.slot === 18 || p.slot === 19))
    await db.exec(readFileSync(new URL('../supabase/migrations/20261208120000_christmas_automatic_exchange.sql', import.meta.url), 'utf8'))
    const afterBackfill = await as(1, () => call('state'))
    assert.deepEqual(
      afterBackfill.directory.filter(p => p.slot === 18 || p.slot === 19).map(p => p.display_name),
      ['Ornament 18', 'Ornament 19'],
    )
    await as(1, () => call('send', [afterBackfill.directory.find(p => p.slot === 19).id, 'star', 'Merry Christmas!']))
    await assert.rejects(as(2, () => call('participate', [false, ''])), /does not exist/)
    const restored = await as(2, () => call('state'))
    assert.deepEqual(restored.participant, { display_name: 'Ornament 18', active: true })
    assert.ok(restored.inbox.some(p => p.id === mappedGift))
    assert.equal(restored.directory.find(p => p.slot === 2).id, to)
    assert.ok(!restored.directory.some(p => p.slot === 20 || p.slot === 17))
    assert.deepEqual((await as(4, () => call('state'))).participant, { display_name: 'Ornament 19', active: true })
    await db.query('insert into auth.users values ($1)', [id(16)])
    await db.query("insert into public.profiles values ($1,'reader','EC(H)','EE(H)','Math(S)')", [id(16)])
    await as(4, () => call('link_ornament', [20, id(16)]))
    const linked = await as(16, () => call('state'))
    assert.deepEqual(linked.participant, { display_name: 'Ornament 20', active: true })
    const jason = (await as(2, () => call('state'))).directory.find(p => p.slot === 20)
    await as(2, () => call('send', [jason.id, 'star', 'Welcome to the exchange!']))
    await as(16, () => call('send', [to, 'snow', 'A gift after linking']))
    await as(4, () => call('link_ornament', [20, null]))
    await assert.rejects(as(2, () => call('send', [jason.id, 'star', 'No longer linked'])), /not accepting/)
    assert.ok((await as(16, () => call('state'))).inbox.length > 0)

    await db.exec(readFileSync(new URL('../supabase/migrations/20261208130000_christmas_manage_sent_gifts.sql', import.meta.url), 'utf8'))
    const editedGift = locked.inbox[0].id
    const removedGift = locked.inbox[1].id
    await assert.rejects(as(0, () => call('remove_sent', [editedGift])), /permission denied/)
    for (const other of [3, 4]) {
      await assert.rejects(as(other, () => call('edit_sent', [editedGift, 'star', 'Changed'])), /unavailable/)
      await assert.rejects(as(other, () => call('remove_sent', [editedGift])), /unavailable/)
    }
    await assert.rejects(as(1, () => call('edit_sent', [editedGift, 'star', ' '])), /1–280/)
    await assert.rejects(as(1, () => call('edit_sent', [editedGift, 'invalid', 'Changed'])), /gift design/)
    await as(1, () => call('edit_sent', [editedGift, 'holly', 'Updated Christmas wish']))
    await as(1, () => call('remove_sent', [removedGift]))
    const updatedSent = (await as(1, () => call('state'))).sent
    assert.deepEqual(updatedSent.find(p => p.id === editedGift), {
      id: editedGift, recipient_name: 'Ornament 2', design: 'holly', wish: 'Updated Christmas wish',
    })
    assert.ok(!updatedSent.some(p => p.id === removedGift))
    const updatedInbox = (await as(3, () => call('state'))).inbox
    assert.ok(!updatedInbox.some(p => p.id === removedGift))
    assert.deepEqual(updatedInbox.find(p => p.id === editedGift), {
      id: editedGift, design: 'holly', opened: false, reported: false,
    })

    await db.exec(readFileSync(new URL('../supabase/migrations/20261214120000_christmas_gift_designs.sql', import.meta.url), 'utf8'))
    const newDesigns = ['sugarplum', 'candy', 'midnight']
    for (const design of newDesigns) {
      await as(1, () => call('send', [to, design, 'A new wrapping']))
      await as(1, () => call('edit_sent', [editedGift, design, 'Updated Christmas wish']))
      assert.equal((await as(3, () => call('state'))).inbox.find(p => p.id === editedGift).design, design)
    }
    await assert.rejects(as(1, () => call('send', [to, 'unknown', 'Invalid design'])), /gift design/)
    const inboxDesigns = (await as(3, () => call('state'))).inbox.map(p => p.design)
    assert.ok(newDesigns.every(design => inboxDesigns.includes(design)))
    assert.ok(inboxDesigns.includes('snow'))

    await now('2026-12-24 16:00:00+00')
    assert.ok((await as(3, () => call('state'))).star_message.includes('Merry Christmas'))
    await assert.rejects(as(1, () => call('edit_sent', [editedGift, 'snow', 'Too late'])), /before they unlock/)
    await assert.rejects(as(1, () => call('remove_sent', [editedGift])), /before they unlock/)
    assert.deepEqual(await as(3, () => call('open', [editedGift])), {
      sender_name: 'Ornament 1', wish: 'Updated Christmas wish',
    })
  } finally { await db.close() }
})
