import assert from 'node:assert/strict'
import test from 'node:test'
import { createLock, verifyLock, reminderDue } from '../src/lib/local-lock.ts'
test('screen lock verifier is salted and rejects an incorrect passphrase', async()=>{
  const a=await createLock('test passphrase'), b=await createLock('test passphrase')
  assert.notEqual(a,b)
  assert.equal(await verifyLock('test passphrase',a),true)
  assert.equal(await verifyLock('wrong passphrase',a),false)
  assert.equal(await verifyLock('test passphrase','bad-structure'),false)
  await assert.rejects(createLock('short'))
})
test('export reminders respect the chosen interval',()=>{
  const t=1720000000000, day=86400000
  assert.equal(reminderDue(7,t,t+7*day-1),false)
  assert.equal(reminderDue(7,t,t+7*day),true)
  assert.equal(reminderDue(0,t,t+50*day),false)
})
