import './typescript-loader.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createAuthSession } from '../src/lib/auth-session.ts'
import { canAccessRoute } from '../src/lib/access.ts'

const reader = { id:'reader',email:'reader@synthetic.invalid',name:null,role:'reader' }
const tick = () => new Promise(resolve => setTimeout(resolve, 2))
const deferred = () => { let resolve; const promise = new Promise(r => { resolve=r }); return { promise,resolve } }
function setup(lookup = async () => reader) {
  let listener, redirects=0, unsubscribed=false, calls=0
  const identities=[]
  const source = {
    currentUser: identity => { calls++; identities.push(identity); return lookup(identity) },
    subscribeAuth: fn => { listener=fn; return () => { unsubscribed=true } },
    signOut: async () => listener('SIGNED_OUT',null),
  }
  const auth = createAuthSession(source, () => redirects++)
  return { auth,source,emit:(event,identity)=>listener(event,identity),start:()=>auth.start(),calls:()=>calls,identities,redirects:()=>redirects,unsubscribed:()=>unsubscribed }
}

test('persisted session waits for one initial event and one profile lookup', async () => {
  const request=deferred(), f=setup(() => request.promise)
  assert.equal(f.auth.getSnapshot().status,'checking')
  const stop=f.start()
  assert.equal(f.calls(),0,'subscription alone does not duplicate getSession')
  f.emit('INITIAL_SESSION',reader)
  assert.equal(f.calls(),0,'no query inside the Supabase callback')
  await tick()
  assert.equal(f.calls(),1)
  assert.equal(f.identities[0].id,reader.id)
  request.resolve(reader); await tick()
  assert.equal(f.auth.getSnapshot().status,'signed-in')
  assert.deepEqual(f.auth.getSnapshot().user,reader)
  assert.equal(f.redirects(),1)
  f.emit('TOKEN_REFRESHED',reader)
  await tick()
  assert.equal(f.calls(),1,'token refresh does not reload the profile')
  f.emit('SIGNED_IN',reader)
  assert.equal(f.auth.getSnapshot().status,'signed-in','profile revalidation keeps the page mounted')
  await tick()
  assert.equal(f.calls(),2,'a later sign-in event revalidates permissions')
  stop(); assert.equal(f.unsubscribed(),true)
})

test('signed-out or expired initial sessions show no protected account or profile request', async () => {
  const f=setup(),stop=f.start()
  f.emit('INITIAL_SESSION',null)
  assert.equal(f.auth.getSnapshot().status,'signed-out')
  assert.equal(f.auth.getSnapshot().user,null)
  assert.equal(f.calls(),0)
  stop()
})

test('failed profile checks fail closed while an initial session is resolving', async () => {
  for (const lookup of [async () => null,async () => { throw Error('Offline') }]) {
    const f=setup(lookup), stop=f.start()
    f.emit('INITIAL_SESSION',reader)
    await tick(); await tick()
    assert.equal(f.auth.getSnapshot().status,'signed-out')
    assert.equal(f.auth.getSnapshot().user,null)
    assert.equal(f.redirects(),0)
    stop()
  }
})

test('slow initial restoration stays undecided without showing an account', async () => {
  const request=deferred(),f=setup(() => request.promise),stop=f.start()
  f.emit('INITIAL_SESSION',reader)
  await tick()
  assert.equal(f.auth.getSnapshot().status,'checking')
  assert.equal(f.auth.getSnapshot().user,null)
  request.resolve(reader); await tick()
  assert.equal(f.auth.getSnapshot().status,'signed-in')
  stop()
})

test('signout invalidates a pending profile request immediately', async () => {
  const request=deferred(),f=setup(() => request.promise),stop=f.start()
  f.emit('INITIAL_SESSION',reader); await tick()
  f.emit('SIGNED_OUT',null)
  assert.equal(f.auth.getSnapshot().status,'signed-out')
  request.resolve({ ...reader,role:'admin' }); await tick()
  assert.equal(f.auth.getSnapshot().user,null)
  stop()
})

test('duplicate startup events share one lookup and a changed identity supersedes stale results', async () => {
  const first=deferred(),second=deferred()
  const f=setup(identity => identity.id===reader.id ? first.promise : second.promise),stop=f.start()
  f.emit('SIGNED_IN',reader)
  f.emit('INITIAL_SESSION',reader)
  await tick()
  assert.equal(f.calls(),1)
  const admin={ ...reader,id:'admin',role:'admin' }
  f.emit('SIGNED_IN',admin); await tick()
  second.resolve(admin); await tick()
  first.resolve(reader); await tick()
  assert.equal(f.auth.getSnapshot().user.id,'admin')
  assert.equal(f.calls(),2)
  stop()
})

test('sign-in completion shares the auth event lookup instead of checking twice', async () => {
  const f=setup(),stop=f.start()
  f.emit('INITIAL_SESSION',null)
  f.emit('SIGNED_IN',reader)
  await f.auth.authenticated()
  await tick(); await tick()
  assert.equal(f.calls(),1)
  assert.equal(f.auth.getSnapshot().status,'signed-in')
  stop()
})

test('failed signout stays locked against refresh events until explicit login', async () => {
  const f=setup(),stop=f.start()
  f.emit('INITIAL_SESSION',reader); await tick(); await tick()
  const request=deferred()
  f.source.signOut=() => request.promise
  const signingOut=f.auth.signOut()
  f.emit('SIGNED_IN',reader); await tick()
  assert.equal(f.auth.getSnapshot().user,null)
  request.resolve(); await signingOut
  f.source.signOut=async () => { throw Error('Offline') }
  await f.auth.signOut()
  assert.match(f.auth.getSnapshot().error,/Sign out could not finish/)
  f.emit('SIGNED_IN',reader); await tick()
  assert.equal(f.auth.getSnapshot().user,null)
  await f.auth.authenticated()
  assert.equal(f.auth.getSnapshot().user.role,'reader')
  stop()
})

test('cleanup and remount discard stale startup work', async () => {
  const first=deferred(),f=setup(() => first.promise),stop=f.start()
  f.emit('INITIAL_SESSION',reader); await tick()
  stop(); first.resolve(reader); await tick()
  assert.equal(f.auth.getSnapshot().user,null)
  f.source.currentUser=async () => reader
  const stopAgain=f.start()
  f.emit('INITIAL_SESSION',reader); await tick(); await tick()
  assert.equal(f.auth.getSnapshot().status,'signed-in')
  stopAgain()
})

test('route guards preserve Reader, Editor, Admin and separate news-manager roles', () => {
  for (const route of ['today','schedule','materials','school-calendar','news','post','people']) assert.equal(canAccessRoute(null,route),false)
  for (const role of ['reader','editor','admin']) {
    const account={ ...reader,role }
    for (const route of ['today','schedule','materials','school-calendar','news']) assert.equal(canAccessRoute(account,route),true)
    assert.equal(canAccessRoute(account,'post'),role!=='reader')
    assert.equal(canAccessRoute(account,'people'),role==='admin')
  }
  assert.equal(canAccessRoute({ ...reader,news_manager:true },'post'),false)
  assert.equal(canAccessRoute({ ...reader,news_manager:true },'people'),false)
})
