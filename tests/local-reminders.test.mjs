import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import store from '../scripts/reminder-store.cjs'
const {enroll,revise,cancel,dispatch}=store
test('anonymous reminder enrollment, authorization, due dispatch and cancellation',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'pi-links-push-test-'))
  try{
    const keys={p256dh:'B'+ 'A'.repeat(86),auth:'A'.repeat(22)}
    const config={dir}, endpoint='https://fcm.googleapis.com/fcm/send/mock-test-only', subscription={endpoint,keys}
    const token=enroll(config,{days:7,subscription})
    assert.throws(()=>enroll(config,{days:7,subscription:{endpoint:'https://example.com/',keys}}))
    assert.throws(()=>enroll(config,{days:7,subscription}))
    assert.throws(()=>revise(config,{token:'x'.repeat(43),days:7}))
    let count=0;const send=async sub=>{assert.equal(sub.endpoint,endpoint);count++}
    assert.equal(await dispatch(config,send,Date.now()),0)
    revise(config,{token,days:14})
    assert.equal(await dispatch(config,send,Date.now()+15*86400000),1)
    assert.equal(await dispatch(config,send,Date.now()+15*86400000),0)
    cancel(config,token)
    assert.equal(await dispatch(config,send,Date.now()+35*86400000),0)
    assert.equal(count,1)
  }finally{rmSync(dir,{recursive:true,force:true})}
})
