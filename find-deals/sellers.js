import { needs, stacks, tools, classify } from './needs.js'

export const many = (n, one, more = one + 's') => `${n.toLocaleString()} ${n === 1 ? one : more}`
export const day = (d, year = 1) => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...year && { year: 'numeric' } })
const filler = /^(a|an|and|the|of|for|to|in|on|my|our|we|i|with|that|help|helps|companies|company|business|businesses|small|smaller|big|large|enterprise|startup|startups|new|better|best|simple|system|systems|software|tool|tools|platform|platforms|app|apps|service|services|solution|solutions|product|products|consult\w*|implement\w*|agency|agencies|provider|firm|training|support|management|manager|custom|online|commercial|professional|sales|marketing|team|teams|people|work|equipment|supplies|insurance|staffing|office|offices|production|data|security|cloud|video)$/
const sellsIt = /consultant|solutions?\b|account (executive|manager|director|partner)|customer success|\bsales\b|forward deployed|partner|pre-?sales|implementation|product (manager|marketing|expert)|intern\b/i
const leads = /\b(director|head|vp|vice president|chief|lead|general manager|founding|president)\b/i
const age = (d, now) => (new Date(now) - new Date(d)) / 864e5

export function profile(text, extra = {}) {
  const low = text.toLowerCase(), around = tools.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(text))
  const home = Object.keys(stacks).filter(k => stacks[k][2].some(t => around.includes(t))), picked = extra.chosen || (home.length ? home : extra.needs?.filter(k => needs[k]) || Object.keys(needs).filter(k => needs[k].sells.test(text)))
  const words = [...new Set([...low.split(/[^a-z0-9+#]+/).filter(w => w.length > 1 && !filler.test(w)), ...(extra.words || []).map(w => String(w).toLowerCase())])].slice(0, 16)
  const stack = around.length || !/software|system|platform|tool|\bapps?\b|crm|erp|saas/i.test(text) ? null : Object.entries(stacks).find(([k, s]) => picked.includes(k) && new RegExp(`\\b(${s[1]})`, 'i').test(text))
  return { text, service: /service|consult|implement|agency|staffing|recruit|production|clean|support|repair|training|coach|design|outsourc|freelanc|contractor|installation|maintenance/i.test(text), needs: picked, around, stack: stack && { team: stack[0], name: stack[1][0], tools: stack[1][2] }, small: /\b(small|smb|startup|early|local|main street)/i.test(text), words: words.map(w => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(?<=..)s$/, '')}(s|es|ing|ed|er|ers)?\\b`, 'i')) }
}

const runs = /\b(revenue|sales|gtm|go-to-market|marketing|business|commercial|finance|people|hr|support|it|enterprise|data)\b.*\b(ops|operations|systems?|applications?|technology|analyst|product owner|platform)\b|rev ?ops|crm|integration|automation|architect|administrator/i
const work = /\b(admin|own|build|configur|integrat|automat|maintain|optimi|implement|develop|design|improv|migrat|enhanc|manage)/i, using = /such as|similar|hygiene|familiar|e\.g|including|up.to.date|log(ging)? /i
const closers = /account (executive|manage|director)|\bsales\b|business development|\b[sb]dr\b|revenue|deal desk|enablement|go.to.market|gtm|commercial/i
const proof = { places: /office|\bsites?\b|facilit|\bstores?\b|campus|warehouse|factor(y|ies)|showroom|real estate/i, supply: /warehous|inventory|distribution|fulfil|logistic|freight|shipping|supply chain/i, media: /film|\btv\b|studio|animation|music|podcast|video|franchise|series|show/i }
const lift = f => f.weight + (/new|change/.test(f.kind) && !!move(f.quote))

function grade(r, p, now) {
  const { main, found } = r, j = main?.job
  if (!j) return r
  const old = age(j.date || now, now), hit = p.words.some(w => w.test(j.title)) ? 45 : p.words.some(w => w.test(main.quote || '')) ? 40 : main.kind === 'load' ? 40 : p.needs.includes(j.need) ? p.stack ? 34 : 28 : 10
  const extra = found.filter(f => f !== main && f.weight > 0).length, against = found.filter(f => f.weight < 0).reduce((n, f) => n + f.weight * 5, 0)
  const parts = [['How close it is to what you sell', hit - (hit === 45 && !p.around.length && !p.needs.includes(j.need) && !p.words.some(w => w.test(main.quote || '')) ? 12 : 0), 45], ['How strong the clue is', { gap: 23, team: 25, change: 25, new: 22, works: 19, load: 21 }[main.kind] || 15, 25], ['How recent it is', old <= 30 ? 15 : old <= 90 ? 10 : 5, 15], ['Other clues', Math.min(15, extra * 5), 15], ...against ? [['Signs against it', against, 0]] : []]
  return { ...r, parts, match: Math.max(5, Math.min(99, parts.reduce((n, x) => n + x[1], 0))) }
}

export function read(c, p, now) {
  const found = [], add = (kind, weight, text, j, quote) => found.push({ kind, weight, text, job: j, quote })
  const says = (j, s) => p.words.some(w => w.test(s))
  const best = (jobs, f) => jobs.map(j => [f(j), j]).filter(x => x[0]).sort((a, b) => b[0] - a[0])[0]?.[1]
  const fits = j => p.needs.includes(j.need) && (j.need !== 'sales' || closers.test(j.title))
  const tied = (j, q) => p.around.length ? says(j, q) && work.test(q) && !using.test(q) && !/account (executive|manager|director)|partner/i.test(j.title) : says(j, `${q} ${j.title}`) || fits(j) && (proof[j.need] || needs[j.need].jobs).test(q)
  const recent = j => age(j.date, now) <= 120

  const seats = c.jobs.filter(j => says(j, j.title) && !sellsIt.test(j.title) && (p.around.length || p.needs.some(k => /product|data|ai|cloud|security|making/.test(k) && k === j.need) || !/engineer|scientist|developer|programmer/i.test(j.title)))
  if (seats.length) {
    const j = best(seats, j => 1 + leads.test(j.title) + recent(j) + j.clues.some(q => q[0] !== 'tool')), wait = Math.round(age(seats.reduce((a, b) => a.date < b.date ? a : b).date, now)), q = j.clues.find(q => says(j, q[1]))
    add(seats.length > 2 ? 'team' : 'gap', 5 - (seats.length > 8) + leads.test(j.title) * .5, seats.length > 1 ? `They have ${many(seats.length, 'open seat')} for this, including ${j.title}.` : `They’re hiring ${/^[aeiou]/i.test(j.title) ? 'an' : 'a'} ${j.title}, and nobody is in the seat yet.`, j, q?.[1])
    if (wait > 60) add('wait', 1.5, `${seats.length > 1 ? 'The oldest' : 'The'} post has been up for ${wait} days, so this isn’t an easy hire.`)
  }
  const hands = p.around.length && !seats.length && best(c.jobs.filter(j => recent(j) && runs.test(j.title)), j => j.clues.some(q => says(j, q[1]) && work.test(q[1]) && !using.test(q[1])) ? 2 + leads.test(j.title) : 0)
  if (hands) add('works', 4, `They’re hiring ${/^[aeiou]/i.test(hands.title) ? 'an' : 'a'} ${hands.title}, and looking after ${p.around[0]} is part of the job.`, hands, hands.clues.find(q => says(hands, q[1]) && work.test(q[1]) && !using.test(q[1]))[1])
  const told = kind => best(c.jobs, j => { const q = j.clues.find(q => q[0] === kind); if (!q || !recent(j) || !tied(j, q[1]) || sellsIt.test(j.title) && !p.needs.includes('sales')) return 0
    const near = says(j, q[1] + ' ' + j.title), mine = p.needs.includes(j.need); return near || mine ? (near ? 4 : 0) + (mine ? 2 : 0) + q[2] / 2 + leads.test(j.title) : 0 })
  for (const [kind, text] of [['new', 'They’re building something they didn’t have before.'], ['change', 'They’re in the middle of changing how this works.']]) {
    const j = told(kind), q = j?.clues.find(q => q[0] === kind)
    if (q && p.around.length && !move(q[1])) { if (!seats.length && !hands && !found.some(f => f.kind === 'works')) add('works', 4, `They’re hiring ${/^[aeiou]/i.test(j.title) ? 'an' : 'a'} ${j.title}, and part of the job is improving how ${p.around[0]} works for them.`, j, q[1]) }
    else if (q) add(kind, says(j, q[1] + ' ' + j.title) ? 5 : 3.5, text, j, q[1])
  }
  const inTeam = c.jobs.filter(fits), lately = inTeam.filter(j => age(j.date, now) <= 30), team = needs[p.stack?.team || p.needs[0]]?.team
  if (lately.length > 2 && lately.length / c.open > .12) add('surge', 1.5 + Math.min(2, lately.length / c.open * 4), `${lately.length} of their ${many(c.open, 'open job')} are new ${team} jobs from the last 30 days.`, lately[0])
  const stuck = c.jobs.filter(j => age(j.date, now) > 60)
  if (/recruit|staffing/i.test(p.text) && stuck.length > 3 && stuck.length / c.open > .2) add('load', 3 + stuck.length / c.open * 3, `${stuck.length} of their ${many(c.open, 'open job')} have been up for more than two months.`, stuck[0])
  if (!p.around.length && (c.size === 's' || /[mh]/.test(c.size) && c.open < 45) && lately.length && lately.length < 3) add('early', 3, `They’re ${c.size === 's' ? 'a small company' : 'still growing and'} hiring for ${team} right now: ${lately[0].title}.`, lately[0])
  if (p.stack) {
    const crew = c.jobs.filter(j => j.need === p.stack.team), named = p.stack.tools.map(t => [t, crew.filter(j => j.tools.includes(t)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]
    if (named) add('taken', -5, `Their ${team} posts mention ${named[0]}, so they probably already have ${p.stack.name}.`)
    else if (crew.length > 1) add('blank', 2.5, `None of their ${crew.length} ${team} posts name ${p.stack.name} we know. That’s a hint, not proof.`)
  }
  if (p.around.length) { const n = c.jobs.filter(j => p.around.some(t => j.tools.includes(t))).length; if (n > 1) add('uses', 1, `${n} of their job posts mention ${p.around.join(' or ')}, so they already run on it.`) }
  const money = c.raised || c.stage || deal(c)
  if (money) add('money', 1.5, c.raised ? `They’re growing on investors’ money. Their own posts say: “${c.raised[1].replace(/[.\s]+$/, '')}.”` : c.stage ? `They describe themselves as ${c.stage}, so there’s likely fresh money and pressure to grow.` : `They raised money: ${money.title} (${day(money.date)}).`)
  const cuts = c.news?.find(n => /lay(s|ing)? ?off|layoffs|cuts? .*(staff|jobs|headcount|workforce|%)/i.test(n.title))
  if (cuts) add('cuts', -1, `Go carefully, they also cut jobs this year: ${cuts.title}.`)
  const main = found.filter(f => /gap|team|works|new|change/.test(f.kind)).sort((a, b) => lift(b) - lift(a))[0] || !p.around.length && found.find(f => /load|surge|early/.test(f.kind))
  return grade({ c, found, main, score: found.reduce((n, f) => n + f.weight, 0) + (main?.job ? (p.needs.includes(main.job.need) ? 1 : 0) : 0) + (/new|change/.test(main?.kind) && .5) }, p, now)
}

const does = { build: 'building', launch: 'launching', open: 'opening', enter: 'moving into', expand: 'expanding', establish: 'setting up', create: 'creating', 'stand up': 'setting up', form: 'forming', grow: 'growing', scale: 'scaling', rebuild: 'rebuilding' }
const its = s => s.replace(/\b(our|their|my)\b/gi, 'its').replace(/\b(your|we)\b.*| and (bring|help|make|get|keep)\b.*/i, '').trim()
export function move(q) {
  if (!q) return ''
  let m = q.match(/\bmigrat\w+ (?:of [^.,;]{3,40} )?(from [A-Z][^.,;]{2,30}? (?:to|onto) (?:[A-Z][\w/-]*(?: [A-Z][\w/-]*)*))/)
  if (m) return `is moving ${m[1]}`
  m = q.match(/\b(building|launching|opening|entering|expanding|establishing|creating|standing up|forming|rebuilding|build|launch|open|establish|create|stand up)(?: out)? ((?:a|an|our|its|the|new) [^.,;:()]{6,75}?)(?=[.,;:()]| (?:for|to|that|which|with|where|while|focused|as|who|so|by|using|within|across|through|capable|you|we|from|specifically|alongside) |$)/)
  if (m && its(m[2]).split(' ').length > 2 && !/\b(process|relationship|solution|content|experience|system|model|trust|product|feature|dashboard|pipeline|framework|plan)s?$/i.test(m[2])) { const v = m[1].replace(/ing$/, '').replace(/^stand up$|^standing up$/, 'stand up').replace(/^creat$/, 'create'); return `is ${does[v] || m[1]} ${its(m[2])}${/from (scratch|the ground up)/.test(q) ? ' from the ground up' : ''}` }
  m = q.match(/\b(?:a|our) (brand[- ]new [\w-]+(?: (?:team|office|function|program|business|studio|site))?)/i)
  if (m) return `is setting up a ${m[1].toLowerCase()}`
  m = q.match(/\b(?:our|the|[Aa]s the) (?:very )?first ((?:[\w-]+ ){0,3}(?:hire|leader|manager|counsel|recruiter|designer))\b/)
  return m && m[1].replace(/dedicated /, '').includes(' ') ? `is making its first ${m[1].replace(/ hire$|dedicated /g, '')} hire` : ''
}
const short = t => { const [a, ...b] = t.replace(/\(.*?\)|\[.*?\]/g, '').split(/ [-–|] /)[0].split(', '); return (a.trim().includes(' ') || !b.length ? a : `${a}, ${b[0]}`).trim() }
const full = (t, p) => p.words.some(w => w.test(t)) && !p.words.some(w => w.test(short(t))) ? t.replace(/\s*[([].*?[)\]]/g, '').trim() : short(t)
const an = s => (/^(?!US\b|UK\b|uni|use)[aeiou]/i.test(s) ? 'an ' : 'a ') + s
const heads = {
  works: (r, p) => `has ${p.around[0]} work waiting for a new hire`,
  gap: (r, p) => `is missing ${an(full(r.main.job.title, p))}`, team: (r, p) => `has ${r.main.text.match(/\d+/)[0]} ${p.words.map(w => r.main.job.title.match(w)?.[0]).find(Boolean) || needs[r.main.job.need]?.team || ''} jobs to fill`, new: r => `is setting up something new in ${needs[r.main.job.need]?.team || 'its business'}`, change: r => `is changing how its ${needs[r.main.job.need]?.team || 'own'} work gets done`,
  early: r => `is ${r.c.size === 's' ? 'small and ' : ''}looking for ${an(short(r.main.job.title))}`, surge: r => `is adding ${r.main.text.match(/\d+/)[0]} ${needs[r.main.job.need]?.team || ''} people at once`, load: r => `has ${r.main.text.match(/\d+/)[0]} jobs that have sat open for two months`
}
const plays = {
  gap: ['The work is already there, or they wouldn’t be paying for someone to do it.', 'Offer to cover the work now, then hand it over when the hire starts.', 'What’s piling up while this seat is open?', 'They could just be replacing someone, with no extra work behind it.'],
  team: ['One opening is a gap. Several at once usually means a backlog or a big plan.', 'Take a piece of the work they can’t get to until the team is full.', 'Which project is waiting on these hires?', 'They may want to keep all of this in-house.'],
  works: ['Someone has to keep it running and improve it, and that person hasn’t been hired yet.', 'Offer to handle the build work, so the new hire can focus on the business.', '', 'They may want one person to do all of it.'],
  new: ['New things need suppliers, tools and know-how before the team is in place.', 'Help them set it up right the first time, before habits form.', 'What has to be true a year from now for this to have worked?', 'It could be a small test, not a big push.'],
  change: ['That’s a project with a deadline, and the person meant to run it isn’t there yet.', 'Offer to take the riskiest part off their plate.', 'Who’s moving this forward until the role is filled?', 'They may already have a partner for it.'],
  early: ['The first few people in a team usually pick the tools and habits everyone else inherits.', 'Get in while it’s one or two people and nothing is set in stone.', 'How are you handling this today, and what happens when the team doubles?', 'They may be too early to spend money on it.'],
  load: ['Jobs that sit open this long cost money and wear out the people covering for them.', 'Offer to take the hardest ones first, so they can judge you on results.', 'Which open role hurts the most?', 'Some of these may be posts they always leave up.'],
  surge: ['What worked for a few people usually breaks when the team doubles.', 'Get in before they settle on something, while the new team is still forming.', 'What will stop working first when the new people start?', 'They may have already picked something and just not said so.']
}
export function theory(r, p) {
  if (r.says) return r.says
  const { c, main } = r, [reason, plan, open, wrong] = plays[main.kind], crew = /gap|team/.test(main.kind) && !p.service, tool = p.around[0], j = main.job, n = needs[j?.need] || needs[p.needs[0]] || needs.product
  const ask = tool ? `What’s on your ${tool} list that nobody has time to get to?` : crew ? 'What will the new people need on day one that you don’t have yet?' : /new|early|surge/.test(main.kind) ? n.ask : open
  const why = tool && /gap|team/.test(main.kind) ? `They need ${tool} work done and don’t have the people for it yet. That’s the gap you can fill.` : crew ? `More people doing this work usually means they need more of what you sell: ${p.text}.` : tool || main.kind === 'load' ? reason : `${/early|surge/.test(main.kind) ? n.guess : reason} Their ${n.team} team is likely who’d buy ${p.text}.`
  const angle = crew ? 'Ask about the new hires first, then what they’ll be working with.' : plan
  return { head: `${c.name} ${main.kind === 'new' || main.kind === 'change' || !heads[main.kind] ? move(main.quote) || heads[main.kind](r, p) : heads[main.kind](r, p)}`, why, angle, ask, wrong: crew ? 'They may already have everything these hires need.' : wrong, who: j?.boss ? `The post says this role reports to the ${j.boss}. Start there.` : `Probably the ${n.who}. The post doesn’t say.`,
    mail: `Hi [first name],\n\nI saw ${c.name} is hiring for ${j.title}.${main.quote ? ` One line stood out: “${main.quote.replace(/[.\s]+$/, '')}.”` : ''}\n\n${ask}\n\nI ask because we sell ${p.text}, and this is often when it helps most. Worth 15 minutes next week?\n\n[Your name]` }
}
const deal = c => c.news?.find(n => /rais(es|ed)\b.*\d ?(m|b)|series [a-k]\b/i.test(n.title))
const label = c => c.raised?.[0] || c.stage?.match(/series [a-k]/i)?.[0].replace(/series (.)/i, (_, x) => `Series ${x.toUpperCase()}`) || (deal(c) ? deal(c).title.match(/series [a-k]\b/i)?.[0] || 'Raised this year' : '')
export const prepare = c => ({ ...c, funding: label(c), size: /[sm]/.test(c.size) && label(c) ? 'h' : c.size, jobs: c.jobs.map(([title, place, date, url, clues, boss, t]) => ({ title, place, date, url, clues, boss, tools: t.map(i => tools[i]), need: classify(title) })) })
export function find(companies, p, now) {
  const own = p.stack?.tools || p.around
  return companies.filter(c => !own.includes(c.name)).map(c => read(c, p, now)).filter(r => r.main && r.score >= (r.c.size === 's' ? 4.8 : 5.5)).sort((a, b) => b.score - a.score)
}

export function spotted(c, p, now) {
  const r = read(c, p, now)
  if (r.main) return r
  const say = q => p.words.some(w => w.test(q[1])) || q[0] !== 'tool', j = c.jobs.find(j => j.clues.some(say)) || c.jobs[0], q = j.clues.find(say)
  r.main = { kind: /new|change/.test(q?.[0]) ? q[0] : 'gap', weight: 1, text: `They’re hiring for ${j.title}.`, job: j, quote: q?.[1] }
  r.found.unshift(r.main)
  return { ...grade(r, p, now), loose: true }
}
