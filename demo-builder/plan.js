import { kinds } from './kinds.js'

const signal = /\b(needs?|want|wish|must|ha(s|ve) to|can.?t|cannot|don.?t|never|nobody|no one|won.?t|worr\w*|concern\w*|afraid|prove|show|see|saw|if|unless|before|too|slow\w*|late|manual\w*|by hand|wast\w*|los(e|es|ing|t)|miss\w*|costs?|spend\w*|takes?|took|hours?|spreadsheets?|errors?|wrong|gone|quit|stop(s|ped)?|br(eak|oke)\w*|fail\w*|forg[eo]t\w*|risk\w*|audit\w*|chas\w*|struggl\w*|problem|hard)\b|\?|[$€£]\d|\d+ [\w -]+ (a|per|every|each) (day|week|month|year)\b/i
const explicit = /\b(sign (off|it|this)|say yes|approve (it|this)|go ahead|convince|prove|show me|(needs?|wants?|have|has|like|love) to see|if (i|we) (could |can )?(see|saw)|deal.?breaker|(won.?t|can.?t|not going to) (buy|sign|move|approve))\b/i
const labels = /^(me|us|i|we|rep|seller|notes?|goals?|next steps?|budget|agenda|attendees|actions?|problems?|pains?|date|call|summary|timeline|subject|from|to|re|company|background|context)$/i
export const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`
export const single = s => s.replace(/ies$/, 'y').replace(/(ss|x|ch|sh)es$/, '$1').replace(/([^s])s$/, '$1')
const uniq = a => [...new Set(a.filter(Boolean))]

export function read(notes) {
  const people = new Map(), lines = []
  for (const raw of notes.split(/\n+/)) {
    const [, who, role, rest] = raw.trim().replace(/^[[(]?\d{1,2}:\d\d(:\d\d)?[\])]?\s*|^[•*–-]\s*/, '').match(/^([A-Z][\w’'.-]*(?: [A-Z][\w’'.-]*){0,2})\s*(?:\(([^)]+)\))?\s*:\s+(.+)$/) || []
    const name = who && !labels.test(who) ? who : ''
    if (name && !people.get(name)) people.set(name, role || '')
    if (/^(me|us|i|we|rep|seller)$/i.test(who || '')) continue
    for (const text of (rest || raw).split(/(?<=[.!?])\s+/).map(s => s.trim())) if (text.split(' ').length > 3) lines.push({ who: name, text })
  }
  return { people: [...people].map(([name, role]) => ({ name, role, last: false })), lines }
}

const hits = (text, k) => (text.match(kinds[k].clue) || []).length
const asked = text => text.match(/\b(?:see|show (?:me|us))\s+(?!if|how|who|what|where|when|why)(.+?)(?:\s+before\b.*|[.!?]|$)/i)?.[1]
const place = text => signal.test(text) ? Object.keys(kinds).map(k => [k, hits(text, k)]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]?.[0] || (/\b(worr|afraid|concern)/i.test(text) || explicit.test(text) ? 'own' : 0) : 0
export const words = s => ({ t: s.thing.trim().toLowerCase() || 'requests', o: single(s.thing.trim().toLowerCase() || 'requests'), u: s.offer.trim() || 'Your product',
  system: (s.stack.some(t => t.type === 'source') ? ['', ''] : s.notes.match(/\bour ((?:[a-z-]+ ){1,3}(?:system|software|platform|crm|erp))\b/i) || ['', ''])[1].replace(/^/, 'the ').replace(/^the $/, s.stack.find(t => t.type === 'source')?.name || 'the current system') })
export const moment = (k, s, lines = []) => ({ kind: k, lines, see: k === 'own' && lines.map(l => asked(l.text)).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1))[0] || kinds[k].see(words(s)), say: kinds[k].say, ask: kinds[k].ask, in: true, real: !!kinds[k].real })
export const names = m => uniq(m.lines.map(l => l.who))

export function plan(s) {
  const { people, lines } = read(s.notes), found = {}
  s.rest = []
  for (const l of lines) { const k = place(l.text); (k ? found[k] ||= [] : s.rest).push(l) }
  // They either say who decides, or money talk is the best hint
  const boss = lines.find(l => l.who && /\b(sign (off|it|this)|my (call|decision|budget)|final say|i.?ll (decide|approve))\b/i.test(l.text))?.who
  s.people = people.map(p => ({ ...p, last: p.name === boss }))
  const score = m => m.lines.length * 2 + m.lines.filter(l => explicit.test(l.text)).length * 3 + (m.lines.some(l => /\d/.test(l.text)) ? 1 : 0) + (names(m).includes(boss) ? 2 : 0)
  const best = Object.entries(found).map(([k, l]) => moment(k, s, l)).sort((a, b) => score(b) - score(a))
  best.forEach((m, i) => m.in = i < 5)
  s.moments = ['win', 'worry', 'money'].flatMap(g => best.filter(m => kinds[m.kind].group === g))
  s.math = math(lines.map(l => l.text))
}

export function math(texts) {
  const number = x => parseFloat(x.replace(/,/g, '')), every = '(?:a|per|every|each)\\s+(day|week|month|year)'
  const money = texts.map(t => t.match(new RegExp(`([$€£])\\s?(\\d[\\d,.]*\\d|\\d)(?:\\s?(k|m)\\b)?(?:\\s+${every})?`, 'i'))).filter(Boolean).sort((a, b) => !!a[4] - !!b[4])[0]
  const count = texts.map(t => t.match(new RegExp(`(\\d[\\d,]*)\\s+((?!hours?|minutes?)[a-z-]+(?: [a-z-]+)?)\\s+${every}`, 'i'))).find(Boolean)
  const hours = texts.map(t => t.match(new RegExp(`(\\d[\\d.]*)\\s+(hours?)\\s+${every}`, 'i'))).find(Boolean)
  const sign = money?.[1] || '$', each = money && number(money[2]) * ({ k: 1e3, m: 1e6 }[money[3]?.toLowerCase()] || 1)
  if (each && money[4]) return { sign, count: 1, what: 'bills', every: money[4].toLowerCase(), each, share: 25, real: true }
  const n = each && count || hours && !each && hours || count
  return n ? { sign, count: number(n[1]), what: n[2].toLowerCase(), every: n[3].toLowerCase(), each: each || 40, share: 25, real: !!each } : { sign, count: 1, what: 'times it goes wrong', every: 'week', each: each || 50, share: 25, real: false }
}
export const yearly = m => m.count * m.each * { day: 250, week: 52, month: 12, year: 1 }[m.every]

export function why(s, m) {
  const shown = s.moments.filter(x => x.in), at = shown.indexOf(m), who = names(m), n = m.lines.length, boss = s.people.find(p => p.last && who.includes(p.name))
  const heard = !n ? 'You added this one' : `${who.length ? list(who) : 'They'} brought it up${n > 1 ? n === 2 ? ' twice' : ` ${n} times` : ''}${boss ? `, and ${boss.name} has the final say` : ''}`
  if (!m.in) return n ? `${who.length ? list(who) : 'They'} mentioned it, but other things matter more. Have it ready in case someone asks.` : 'Nobody asked for it.'
  const { group } = kinds[m.kind]
  if (!at) return `${heard}. It goes first, so nobody waits for the part they came for.`
  if (group === 'money') return `${heard}. It goes ${at === shown.length - 1 ? 'last' : 'here'}, once they’ve seen what the money buys.`
  if (group === 'worry') return `${heard}. A worry is easier to settle once they want the thing.`
  return `${heard}. It builds on what they’ve just seen.`
}

export function gaps(s) {
  const news = s.stack.filter(t => t.add).map(t => t.name)
  const shown = s.moments.filter(m => m.in), covered = shown.flatMap(names), all = s.moments.flatMap(m => m.lines)
  return [
    ...s.people.filter(p => !covered.includes(p.name)).map(p => [`You don’t know what ${p.name} needs to see.`, `${p.name}, what would make this an easy yes for you?`]),
    !s.people.some(p => p.last) && [s.people.length ? 'You haven’t marked who has the final say.' : 'You don’t know who has the final say.', 'Who else needs to be comfortable with this before you go ahead?'],
    !all.some(l => explicit.test(l.text)) && ['Nobody has told you what would get a yes.', 'If I could show you one thing that would settle this, what would it be?'],
    !s.math.real && ['You don’t have a number for what the problem costs.', 'What does it cost you each time this happens?'],
    s.stack.some(t => t.type === 'source') && news.length && [`You need to know how ${list(s.stack.filter(t => t.type === 'source').map(t => t.name))} would connect.`, 'Who looks after that system, and has anything been connected to it before?'],
    shown.length > 5 && [`${shown.length} is a lot to show.`, 'If we only had ten minutes, which of these would you want to see?'],
    !s.goal.trim() && ['You haven’t said what you’re asking them to do next.', 'If this does what you need, what happens next on your side?']
  ].filter(Boolean)
}
