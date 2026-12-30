import { address, saved } from '../call-prepper/ai.js'
import { kinds } from './kinds.js'
import { moment } from './plan.js'
import { passages, candidates } from './docs.js'

const flat = s => String(s).toLowerCase().replace(/[“”"]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.\s]+$/, '')

export function merge(s, r) {
  const source = flat([s.notes, s.offer, s.company, s.goal, ...s.docs.map(d => d.text)].join(' '))
  const ok = (x, max = 200) => typeof x === 'string' && x.trim() && x.length <= max && (x.match(/\d[\d,.]*\d|\d/g) || []).every(n => source.includes(n))
  const five = a => Array.isArray(a) && a.length === 5 && a.every(x => typeof x === 'string' && x.trim() && x.length < 60)
  if (!s.thing.trim() && ok(r.thing, 30)) s.thing = r.thing
  if (!s.examples.trim() && five(r.examples)) s.examples = r.examples.join('\n')
  if (five(r.steps)) r.steps.forEach((x, i) => s.words['auto.' + i] ??= x)
  const { clues, why, plan, message } = r.story || {}
  for (const [k, x] of [...(Array.isArray(clues) ? clues : []).map((x, i) => ['clue' + i, x]), ['why', why], ['plan', plan], ['msg', message]]) if (ok(x)) s.words['flow.' + k] ??= x
  const picked = (Array.isArray(r.moments) ? r.moments : []).filter((m, i, a) => Object.hasOwn(kinds, m?.kind) && a.findIndex(x => x?.kind === m.kind) === i).map(m => {
    const lines = (Array.isArray(m.quotes) ? m.quotes : []).filter(q => q && flat(q.text).length > 8 && flat(s.notes).includes(flat(q.text))).map(q => ({ who: s.people.some(p => p.name === q.who) ? q.who : '', text: q.text }))
    const now = s.moments.find(x => x.kind === m.kind)
    return (lines.length || now) && { ...(now || moment(m.kind, s)), ...(lines.length && { lines }), in: true, ...Object.fromEntries(['see', 'say', 'ask'].filter(k => ok(m[k], 300)).map(k => [k, m[k]])) }
  }).filter(Boolean).slice(0, 5)
  if (!picked.length) throw Error('empty')
  const lines = s.docs.flatMap(passages)
  s.proof = Object.fromEntries((Array.isArray(r.moments) ? r.moments : []).map(m => [m?.kind, lines.find(p => m?.proof && flat(p.text) === flat(m.proof))]).filter(x => x[1]))
  s.picks = {}
  s.moments = [...picked, ...s.moments.filter(m => !picked.some(p => p.kind === m.kind)).map(m => ({ ...m, in: false }))]
  s.rest = []
  s.gaps = (Array.isArray(r.gaps) ? r.gaps : []).filter(g => ok(g?.gap) && ok(g?.ask)).slice(0, 4).map(g => [g.gap, g.ask])
}

// Only the lines that could back something up go to the AI
const documents = s => s.docs.map(d => { const one = { docs: [d] }; return { name: d.name, lines: [...new Set(Object.keys(kinds).flatMap(kind => candidates(one, { kind, text: s.notes }).map(p => p.text)))].slice(0, Math.ceil(60 / s.docs.length)) } })

export async function improve(s) {
  const r = await fetch(address + '/demo-builder', { method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + encodeURIComponent(saved()) },
    body: JSON.stringify({ company: s.company, offer: s.offer, goal: s.goal, stack: s.stack, documents: documents(s), notes: s.notes.slice(0, 40000), kinds: Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, v.name])) }) })
  if (!r.ok) throw Error(r.status)
  merge(s, await r.json())
}
