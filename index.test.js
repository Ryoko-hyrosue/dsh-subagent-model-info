import test from 'node:test'
import assert from 'node:assert/strict'
import { projection as p } from './index.js'

const child = (start = 0) => p.init({ origin: 'subagent' }, start)
const header = (seq, model, reasoningEffort, defaulted = false) => ({
  type: 'request/header', seq,
  data: { header: { config: { model, reasoningEffort }, adapterDefaults: { reasoningEffort: defaulted } } },
})
const desc = { type: 'subagent/descriptor', seq: 2, data: { agentModel: 'planned', agentReasoningEffort: 'medium' } }
const view = state => p.wire.viewSchema.parse(p.wire.view(p.stateSchema.parse(state)))

test('ordinary sessions publish no metadata', () => {
  assert.equal(view(p.apply(p.init({}, 0), header(0, 'main', 'high'))), null)
})
test('ignores fork history including nested subagent descriptors', () => {
  const s = child(4)
  assert.equal(p.apply(s, desc), s)
  assert.equal(p.apply(s, header(3, 'ancestor', 'high')), s)
  assert.equal(view(s), null)
  assert.equal(view(p.apply(s, header(4, 'own', 'low'))).model, 'own')
})
test('actual config supersedes creation options, including defaulted effort', () => {
  const initial = p.apply(child(), desc)
  assert.deepEqual(view(initial), { initial: true, model: 'planned', effort: 'medium', defaulted: false })
  const actual = p.apply(initial, header(3, 'effective', 'xhigh', true))
  assert.deepEqual(view(actual), { initial: false, model: 'effective', effort: 'xhigh', defaulted: true })
  assert.equal(p.apply(actual, { type: 'model/selection', seq: 4, data: { model: 'next' } }), actual)
  assert.equal(p.apply(actual, header(5, 'effective', 'xhigh', true)), actual)
})
test('missing values never reuse stale effort and other sessions stay independent', () => {
  const a = p.apply(child(), header(1, 'alpha', 'extreme'))
  const b = p.apply(child(), header(1, 'beta', 'none'))
  assert.equal(view(p.apply(a, header(2, 'gamma'))).effort, null)
  assert.equal(view(a).effort, 'extreme')
  assert.equal(view(b).effort, 'none')
  assert.equal(view(p.apply(b, header(2, ' ', ''))).model, null)
})
