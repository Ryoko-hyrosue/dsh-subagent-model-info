import { z } from 'zod'

export const inject = ['sessionProjections']

const infoSchema = z.object({
  model: z.string().nullable(),
  effort: z.string().nullable(),
  initial: z.boolean(),
  defaulted: z.boolean(),
}).strict().nullable()

const text = value => typeof value === 'string' && value.trim() ? value.trim() : null

// modelSelection deliberately drops adapter defaults. Read the effective request
// header instead, never a pending selection or a fork's inherited request.
export const projection = {
  key: 'localSubagentModelInfo',
  stateVersion: 1,
  stateSchema: z.object({ start: z.number().int().nonnegative(), info: infoSchema }).strict().nullable(),
  init: (header, inheritedEventCount) => header.origin === 'subagent'
    ? { start: inheritedEventCount, info: null } : null,
  apply(state, event) {
    if (state === null || event.seq < state.start) return state
    const initial = event.type === 'subagent/descriptor'
    if (!initial && event.type !== 'request/header') return state
    if (initial && state.info?.initial === false) return state
    const header = event.data.header
    const model = text(initial ? event.data.agentModel : header?.config?.model)
    const effort = text(initial ? event.data.agentReasoningEffort : header?.config?.reasoningEffort)
    const defaulted = !initial && effort !== null && header?.adapterDefaults?.reasoningEffort === true
    const prev = state.info
    if (prev && prev.model === model && prev.effort === effort && prev.initial === initial && prev.defaulted === defaulted) return state
    return { start: state.start, info: { model, effort, initial, defaulted } }
  },
  wire: { summary: false, viewSchema: infoSchema, view: state => state?.info ?? null },
}

export async function apply(ctx) {
  // Registration and disposal are owned by the plugin's Cordis fiber.
  await ctx.sessionProjections.register(projection)
}
