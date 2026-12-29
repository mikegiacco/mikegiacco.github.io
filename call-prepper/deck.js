import { personas, moments, stances } from './people.js'

const topics = {
  problem: /\b(struggl|slow|delay|late\b|manual|wast|los(e|ing|t)\b|miss(ed|ing)?\b|error|rework|complain|backlog|frustrat|spreadsheet|problem|overtime|chas(e|ing)|penalt|blind|guess)\w*/gi,
  proof: /\b(reduc|cut\b|saved?\b|saving|increas|improv|faster|grew|fewer|dropped|customers?\b|clients?\b|payback|results?\b|case study)\w*/gi,
  money: /[$€£]\s?\d|\b(pric|costs?\b|budget|payback|fees?\b|discount|per month|a month|per year|a year)\w*/gi,
  safety: /\b(secur|complian|gdpr|soc ?2|iso ?\d|encrypt|privacy|private|safety|certif|audit|password|access control)\w*/gi,
  terms: /\b(contract|terms?\b|cancel|notice\b|warrant|guarantee|liab|insur|refund|renew)\w*/gi,
  fit: /\b(integrat|connect|works? with|import|existing|compatib|api\b|plugs?\b|set ?up)\w*/gi,
  plan: /\b(weeks?|days?|months?|phase|pilot|trial|kick ?off|roll ?out|go live|timeline|first step|start with)\b/gi,
  ease: /\b(eas(y|ier|ily)|simple|minutes|one (tap|button|click|screen|place)|automatic|no more|without|instead of)\w*/gi,
  support: /\b(train|support|help ?desk|onboard|learn|guide)\w*/gi,
  growth: /\b(revenue|grow|retention|keep customers|win|won\b|market|reorder|repeat|renewals?|referr|new customers|accounts?)\w*/gi,
  fix: /\b(we|our|lets?|gives?|shows?|sends?|tracks?|helps?|automatic|alerts?)\b/gi
}
const amount = /([$€£]\s?\d[\d,.]*\d?\s?(k|m|million|billion)?\b)|((\d[\d,.]*|two|three|four|five|six|seven|eight|nine|ten|half)[\s-]?(%|percent|x\b|times|hours?|days?|weeks?|months?|minutes?|million))/i
const hits = (text, topic) => (text.match(topics[topic]) || []).length
const words = s => new Set(s.toLowerCase().match(/[a-z]{4,}/g)?.filter(w => !/^(this|that|with|what|your|they|their|have|from|will|need|when|does|about|into)$/.test(w)).map(w => w.slice(0, 6)))

export function facts({ name, text, side }) {
  return text.split(/(?<=[.!?])\s+|\n+/).map(raw => {
    let t = raw.replace(/^[\s•●▪\-–*·\d.)]+(?=[A-Za-z$€£“"])/, '').replace(/\s+/g, ' ').trim(), who
    if (side === 'them') t = t.replace(/^([A-Z][\w’'. ]{1,24}(\([^)]*\))?):\s+(?=\S)/, (_, w) => (who = w, ''))
    return { text: t[0]?.toUpperCase() + t.slice(1), who, file: name, side }
  }).filter(f => { const n = f.text.split(' ').length; return n > 3 && n < 40 })
}
export const useful = f => Object.keys(topics).filter(k => k !== 'fix' && !(k === 'problem' && f.side === 'us')).map(k => [k, hits(f.text, k)]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]?.[0]

export function build({ company, offer, goal, shift, files, groups }) {
  const all = files.flatMap(facts), used = new Set(), gaps = []
  let turn = 0
  const them = company.trim() || 'your team'
  const rank = (topic, side, label = '', fresh = true, group) => {
    const others = words(groups.filter(g => g !== group).map(g => g.name).join(' '))
    const want = words(label)
    return all.filter(f => (!side || f.side === side) && !(fresh && used.has(f))).map(f => {
      const shared = [...words(f.text)].filter(w => want.has(w)).length, n = topic ? hits(f.text, topic) * (topic === 'fix' || useful(f) === topic ? 1 : .5) : 0
      const theirs = group && [...words(f.text)].some(w => others.has(w)) ? 1.5 : 0
      return { f, s: n || shared > 1 ? n - theirs + shared * 1.5 + (/problem|proof|money/.test(topic) && amount.test(f.text) ? 1 : 0) : 0 }
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.f)
  }
  const take = (n, ...args) => rank(...args).slice(0, n).map(f => (used.add(f), f))
  const guess = label => Object.keys(topics).find(k => k !== 'fix' && hits(label, k))
  const asker = topic => groups.find(g => g.needs.some(n => n[1] === topic)) || groups[turn++ % groups.length]
  const answer = (who, fact) => ([q, a, avoid, topic]) => {
    const f = fact || rank(topic, topic === 'problem' ? 'them' : 'us', '', false)[0]
    return { who: (who || asker(topic))?.name || 'Anyone', q, a, avoid, proof: f && (f.who ? `${f.who}: ${f.text}` : f.text), file: f?.file }
  }
  const slide = (kind, layout, title, more) => ({ kind, layout, title, land: moments[kind]?.land, say: moments[kind]?.say, qa: moments[kind]?.qa.map(answer()) || [], ...more })
  const big = f => ({ number: f.text.match(amount)[0].trim(), points: [{ text: f.text, file: f.file, who: f.who }] })
  const point = f => ({ text: f.text, who: f.who, file: f.file })

  const cost = rank('problem', 'them').filter(f => amount.test(f.text)).sort((a, b) => /[$€£]\s?\d/.test(b.text) - /[$€£]\s?\d/.test(a.text))[0]
  if (cost) used.add(cost); else gaps.push('A number for what the problem costs them. Ask for hours, money or how often it happens.')
  const win = rank('proof', 'us').find(f => amount.test(f.text) && hits(f.text, 'proof') > 1) || rank('proof', 'us').find(f => amount.test(f.text))
  if (!win) gaps.push('A result from a real customer, with a number in it.')
  const problems = rank('problem', 'them'), first = problems.filter((f, i) => problems.findIndex(x => x.who === f.who) === i)
  const heard = [...new Set([...first, ...problems])].slice(0, 3)
  heard.forEach(f => used.add(f))
  if (!heard.length && !cost) gaps.push('What they told you is wrong today. Add your call notes or their emails.')
  const steps = all.filter(f => f.side === 'us' && /^(weeks?|days?|months?|phase|step)\b/i.test(f.text)).slice(0, 4)
  steps.forEach(f => used.add(f))
  if (!steps.length) steps.push(...take(3, 'plan', 'us'))
  if (!steps.length) gaps.push('What happens after they say yes, week by week.')

  const people = groups.map(g => {
    const p = personas[g.persona], points = []
    for (const [label, topic] of g.needs) {
      const [f] = take(1, topic || guess(label), 'us', label, true, g)
      if (f) points.push({ label, ...point(f) })
      else {
        const again = rank(topic || guess(label), 'us', label, false)[0]
        again ? points.push({ label, ...point(again) }) : gaps.push(`For ${g.name}: nothing in your materials covers “${label[0].toLowerCase() + label.slice(1)}”.`)
      }
    }
    return { kind: 'group', layout: 'cards', title: `What this means for *${g.name}*`, points: points.slice(0, 4), group: g.name,
      land: p.land, say: `This part is for ${g.name}. ${stances[g.stance][1]}`, qa: p.qa.map(answer(g)) }
  }).filter(s => s.points.length)
  const fix = take(3, 'fix', 'us')
  const today = [cost, ...take(2, 'problem', 'them')].filter(Boolean)
  const after = [...new Set([...rank('ease', 'us'), ...rank('growth', 'us'), ...rank('ease', 'us', '', false), ...rank('fix', 'us', '', false), ...rank('plan', 'us', '', false)])].slice(0, 2)
  const price = cost && big(cost).number, speakers = [...new Set(all.map(f => f.who).filter(Boolean))].slice(0, 5)
  const headline = win && win.text.split(/,| and | so | in (?=[a-z]+ (?:days|weeks|months|years))/)[0].replace(/\.$/, '').replace(big(win).number, '*$&*')
  const change = shift.trim().replace(/^(.*\bto )(.+)$/i, '$1*$2*')

  const slides = [
    { kind: 'cover', layout: 'cover', title: change || `A plan for *${them}*`, points: [{ text: offer }], land: 'They know what changes for them, before you’ve said a word about yourself.', say: 'This is the change I’d like to talk about today. By the end, I’d like us to agree on one thing, and I’ll tell you what it is now so it’s not a surprise.', qa: [] },
    { kind: 'thanks', layout: 'thanks', title: company.trim() ? `Thank you, *${them}*` : 'Thank *you*', text: speakers.length ? 'You told us how things really work today.' : 'We know your time matters.', points: (speakers.length ? speakers : groups.map(g => g.name)).map(text => ({ text })), land: 'They feel listened to, and the people who helped you get the credit.', say: 'Thank the people who gave you their time, by name. Check they’re happy to be on this slide first.', qa: [] },
    heard.length && slide('heard', 'cards', 'What you told us is *getting in the way*', { points: heard.map(point) }),
    today.length && after.length && slide('cost', 'gap', 'Leaving it alone *already has a cost*', { number: price, points: today.map(point), after: after.map(point), ...(cost && { qa: moments.cost.qa.map(answer(0, cost)) }) }),
    fix.length && slide('fix', 'list', 'How we *fix it*', { points: fix.map(point) }),
    people.length > 1 && slide('map', 'ring', 'Something in it for *everyone in the room*', { points: people.map(p => ({ label: p.group, text: p.points[0].label })) }),
    ...people,
    win && slide('proof', 'story', headline, { ...big(win), points: [win, ...rank('proof', 'us').filter(f => f !== win && amount.test(f.text) && useful(f) === 'proof').slice(0, 1)].map(point) }),
    steps.length && slide('plan', 'steps', 'How we *get started*', { points: steps.map(f => {
      const [, label, rest] = f.text.match(/^([^:]{3,24}):\s*(.+)$/) || [, '', f.text]
      return { label, text: rest, file: f.file }
    }) }),
    slide('ask', 'ask', 'The next step', { points: [{ text: goal.trim() || 'Agree on the first step and a date' }] })
  ].filter(Boolean)
  return { slides, gaps, name: them, groups: groups.map(g => g.name) }
}
