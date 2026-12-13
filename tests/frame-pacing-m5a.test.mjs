import test from 'node:test'
import assert from 'node:assert/strict'
import { WindowFrameDriver } from '../dist/esm/core/WindowFrameDriver.js'
import { Sekai64FrameDriver } from '../dist/esm/renderer-sekai64/Sekai64FrameDriver.js'
import { InteractionManager } from '../dist/esm/interactions/InteractionManager.js'

function mockFrames(t) {
  const oldRequest = globalThis.requestAnimationFrame, oldCancel = globalThis.cancelAnimationFrame, oldDocument = globalThis.document
  let id = 0
  const frames = new Map()
  globalThis.requestAnimationFrame = callback => { frames.set(++id, callback); return id }
  globalThis.cancelAnimationFrame = handle => frames.delete(handle)
  globalThis.document = { pointerLockElement: null }
  t.after(() => { globalThis.requestAnimationFrame = oldRequest; globalThis.cancelAnimationFrame = oldCancel; globalThis.document = oldDocument })
  return { frames, step(time) { const pending = [...frames.values()]; frames.clear(); for (const cb of pending) cb(time) } }
}
for (const Driver of [WindowFrameDriver, Sekai64FrameDriver]) {
  test(`${Driver.name} restart during callback keeps exactly one loop`, t => {
    const { frames, step } = mockFrames(t)
    const driver = new Driver(), calls = []
    driver.start(time => { calls.push(time); driver.start(next => calls.push(next)) })
    step(10); assert.equal(frames.size, 1)
    step(20); assert.equal(frames.size, 1); assert.deepEqual(calls, [10, 20])
    const stale = [...frames.values()][0]
    driver.stop(); driver.start(time => calls.push(time)); stale(30)
    assert.equal(frames.size, 1); assert.deepEqual(calls, [10, 20])
    driver.stop(); assert.equal(frames.size, 0)
  })
}
test('Sekai64 ignores old XR callbacks after returning to desktop', t => {
  const { frames, step } = mockFrames(t)
  const driver = new Sekai64FrameDriver(), calls = []
  const manager = { state: 'active', start(cb) { this.cb = cb }, stop() {} }
  driver.start(time => calls.push(time))
  driver.activateXR(manager, () => {})
  const stale = manager.cb
  stale({time: 10}); driver.deactivateXR(); stale({time: 20}); step(30)
  assert.deepEqual(calls, [10, 30]); assert.equal(frames.size, 1)
  driver.stop()
})
test('hover coalesces mouse input; clicks remain synchronous; disposal cancels pending work', t => {
  const { frames, step } = mockFrames(t)
  const canvas = new EventTarget(); canvas.style = {}; canvas.getBoundingClientRect = () => ({left:0,top:0,width:100,height:100})
  const picks = [], selections = [], events = []
  const primitive = {entityId:'e', interaction:{distance:10}}
  const manager = new InteractionManager({ renderer:{canvas,pick(x,y){picks.push([x,y]);return {primitiveId:'p',distance:1}}}, world:{xr:{state:'idle'},selectPrimitive(v){selections.push(v)},emit(...v){events.push(v)}},compiled:{primitiveById:new Map([['p',primitive]])} })
  function dispatch(type,x,y){ const e = new Event(type); Object.assign(e,{clientX:x,clientY:y}); canvas.dispatchEvent(e) }
  for(let i=0;i<100;i++) dispatch('pointermove',i,2)
  assert.equal(picks.length,0); assert.equal(frames.size,1); step(10)
  assert.deepEqual(picks,[[99,2]]); assert.equal(events.length,1)
  dispatch('click',7,8); assert.deepEqual(picks[1],[7,8]); assert.equal(selections.length,1)
  dispatch('pointermove',2,3); globalThis.document.pointerLockElement=canvas; step(20); assert.equal(picks.length,2)
  globalThis.document.pointerLockElement=null; dispatch('pointermove',4,5); manager.dispose(); assert.equal(frames.size,0);step(30);assert.equal(picks.length,2)
})
