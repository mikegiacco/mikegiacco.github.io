import { needs } from './needs.js'
import { profile, prepare, find, spotted, theory, many, day } from './sellers.js'
import * as fresh from './fresh.js'
import { open, lookup, pasted } from './boards.js'
import { saved as signedIn, unlock, plan, improve } from './ai.js'

const $ = s => document.querySelector(s), main = $('main')
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const web = u => /^https?:/.test(u) ? esc(u) : ''
const kept = { get: () => { try { return JSON.parse(localStorage.deals || '[]') } catch { return [] } }, set: v => { try { localStorage.deals = JSON.stringify(v) } catch {} } }
const state = { text: '', view: 'start', open: false, better: new Map(), top: 6, note: '', saved: new Set(kept.get()) }
let companies = [], newcomers = [], updated, rows = [], p, moves = [], run = 0, filter

const examples = [['Salesforce implementations'], ['a small CRM system', 's', 'h', 'm'], ['TV and film production'], ['forklifts'], ['recruiting services', 's', 'h', 'm']]
const sizes = { s: ['SMB', 'under 200 people'], h: ['HyperScale', 'under 1,000 people, growing on Series A, B, C or later'], m: ['Mid Market', '200 to 999 people'], e: ['Enterprise', '1,000 people or more'] }
const industries = ['AI', 'Aerospace', 'Automotive', 'Education', 'Energy', 'Finance', 'Food', 'Health', 'HR', 'Logistics', 'Manufacturing', 'Media', 'Property', 'Retail', 'Security', 'Services', 'Software', 'Travel']
const kinds = { hiring: ['Hiring for it', /gap|team|works|early|surge|load/], new: ['Building something new', /new/], change: ['Changing how it works', /change/], opened: ['Opened, moved or added a location', /opened|site|moved/], won: ['Won government work', /won/] }
const groups = { size: Object.entries(sizes).map(([k, v]) => [k, v[0], v[1]]), industry: industries.map(k => [k, k]), kind: Object.entries(kinds).map(([k, v]) => [k, v[0]]), service: Object.entries(needs).map(([k, n]) => [k, n.name]) }
const blank = () => ({ size: [], industry: [], kind: [], service: null, days: 0, min: 0, place: '' })
filter = blank()
const link = (u, t) => web(u) ? `<a href="${web(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)
const source = j => `${link(j.url, j.title)}${j.date ? `, ${j.record ? 'dated' : 'posted'} ${day(j.date)}` : ''}`
const quote = (q, j) => `<blockquote>${esc(q)}<cite>${source(j)}</cite></blockquote>`

const ask = () => `<form id="sell"><label for="text">I sell</label><input id="text" value="${esc(state.text)}" placeholder="anything: a CRM, forklifts, TV production" autocomplete="off" required>
  <button class="go">Find deals</button></form>`

const chip = (g, [k, name, note], on) => `<button data-do="pick" data-g="${g}" data-k="${k}" aria-pressed="${on}">${name}${note ? ` <small>${note}</small>` : ''}</button>`
const choose = (id, options) => `<select id="${id}">${options.map(([v, t]) => `<option value="${v}" ${v == filter[id] ? 'selected' : ''}>${t}</option>`).join('')}</select>`
const active = () => [...['size', 'industry', 'kind'].flatMap(g => filter[g].map(k => [g, groups[g].find(x => x[0] === k)])), ...filter.days ? [['days', [0, `Last ${filter.days} days`]]] : [], ...filter.min ? [['min', [0, `${filter.min}% or better`]]] : [], ...filter.place ? [['place', [0, esc(filter.place)]]] : []]
const filters = () => { const on = active(); return `<details id="filters" ${state.open ? 'open' : ''}><summary>Advanced filters${on.length ? ` (${on.length})` : ''}</summary><div class="panel">
    ${[['size', 'Company size'], ['industry', 'Industry'], ['kind', 'What’s happening'], ...p.around.length ? [] : [['service', 'What you offer, going by what you typed']]].map(([g, t]) => `<fieldset><legend>${t}</legend>${groups[g].map(x => chip(g, x, (g === 'service' ? p.needs : filter[g]).includes(x[0]))).join('')}</fieldset>`).join('')}
    <div class="row"><label>Match<br>${choose('min', [[0, 'Any'], [60, '60% or better'], [75, '75% or better'], [85, '85% or better']])}</label><label>Clue from<br>${choose('days', [[0, 'Any time'], [30, 'Last 30 days'], [90, 'Last 90 days']])}</label><label>Location<br><input id="place" value="${esc(filter.place)}" placeholder="New York"></label></div></div></details>
  ${on.length ? `<p class="tags on">${on.map(([g, x]) => `<button data-do="drop" data-g="${g}" data-k="${x[0]}" aria-label="Remove ${x[1]}">${x[1]} <span aria-hidden="true">×</span></button>`).join('')}<button data-do="clear">Clear all</button></p>` : ''}` }
const tags = r => { const { c } = r, n = needs[p.needs.includes(r.main.job.need) ? r.main.job.need : p.needs[0]]?.name; return `<p class="tags">${sizes[c.size] ? `<button data-do="tag" data-g="size" data-k="${c.size}" title="${sizes[c.size][1]}, my estimate">${sizes[c.size][0]}</button>` : ''}${c.industry ? `<button data-do="tag" data-g="industry" data-k="${c.industry}">${c.industry}</button>` : ''}${c.funding ? `<span>${esc(c.funding)}</span>` : ''}${c.offers ? `<span>${c.fresh ? c.offers[0].toUpperCase() + c.offers.slice(1) : `Offers ${esc(c.offers)}`}</span>` : ''}${c.fresh || !n ? '' : `<span class="need">Needs: ${p.around.length ? `${p.around[0]} work` : n.toLowerCase()}</span>`}</p>` }
const score = r => r.parts ? `<details class="match"><summary>${r.match}% match</summary><ul>${r.parts.map(([t, n, max]) => `<li><span>${t}</span><b>${n}${max ? ` of ${max}` : ''}</b></li>`).join('')}</ul><p>My own scoring. It ranks the clues, it doesn’t predict a sale.</p></details>` : ''

const card = (r, i) => {
  const t = { ...theory(r, p), ...r.better }, { c } = r, j = r.main.job, more = r.found.filter(f => f !== r.main && f.kind !== 'wait' || f.quote && f !== r.main), old = r.found.find(f => f.kind === 'wait')
  return `<article aria-label="${esc(c.name)}"><div class="idea"><p class="name"><b>${esc(c.name)}</b><button data-do="save" data-b="${esc(c.board)}" aria-pressed="${state.saved.has(c.board)}">${state.saved.has(c.board) ? 'Saved' : 'Save'}</button></p>${score(r)}
    <h2>${esc(t.head)}</h2>${tags(r)}<p class="why">${esc(r.better ? t.why : `${r.main.text} ${old ? old.text + ' ' : ''}${t.why}`)}</p>
    ${r.main.quote ? quote(r.main.quote, j) : `<p class="from">From ${source(j)}</p>`}
    ${more.length ? `<h3>What else points this way</h3><ul>${more.map(f => `<li>${esc(f.text)}${f.quote && f.quote !== r.main.quote ? quote(f.quote, f.job) : ''}</li>`).join('')}</ul>` : ''}
    <p class="dim">${c.fresh ? `${c.place ? `${esc(c.place)}. ` : ''}From public records, so there’s no job post behind it.` : c.board.startsWith('hn/') ? `Found in a Hacker News hiring thread${c.stage ? '' : '. Size unknown, probably small'}.` : c.board === 'spotted' ? 'From the post you pasted.' : `${many(c.open, 'open job')} on their own job board${c.checked ? `, checked ${day(c.checked)}` : ''}.${c.size ? ' Company size is my estimate.' : ''}`}</p></div>
    <div class="play"><small>Our guess, not a fact</small><h3>Your way in</h3><p>${esc(t.angle)}</p><h3>Who to approach</h3><p>${esc(theory(r, p).who)}</p><h3>Open with this</h3><p class="ask">${esc(t.ask)}</p><h3>What could make this wrong</h3><p>${esc(t.wrong)}</p>
      <details><summary>First email</summary><textarea aria-label="First email to ${esc(c.name)}">${esc(t.mail)}</textarea><button data-do="copy">Copy email</button></details></div></article>`
}

const thin = () => {
  if (state.view !== 'list' || state.note || rows.length > 5 || !filter.size.length) return ''
  const next = Object.keys(sizes).filter(k => !filter.size.includes(k)).map(k => [k, list(p, { ...filter, size: [k] }).length]).filter(x => x[1])
  return next.length ? `<p class="more">I’d rather show you ${rows.length ? 'a few' : 'none'} than pad the list. ${next.map(([k, n]) => `<button data-do="pick" data-g="size" data-k="${k}">Add ${n} ${sizes[k][0]}</button>`).join(' ')}</p>` : ''
}

const views = {
  lock: () => `<section class="hero"><div><h1>Find Deals</h1><p>This one’s private. Enter the password to open it.</p>
    <form id="lock"><input type="password" aria-label="Password" autocomplete="current-password" required><button class="go">Open</button></form><p class="note" role="alert">${esc(state.note)}</p></div></section>`,
  start: () => `<section class="hero"><div><h1>Find Deals</h1><p>Companies give away their plans in the jobs they post, the licenses they get and the work they win. Say what you sell and get a short list worth calling, with the reason why.</p>${ask()}
      <p class="try">Try ${examples.map(([t], i) => `<button data-do="example" data-i="${i}">${t}</button>`).join('')}</p><button class="ghost" data-do="spot">I spotted something myself</button></div>
    <section class="moves" aria-label="Clues from this week"><h2>What companies are giving away right now</h2>${moves.slice(0, 3).map(([c, j, q]) => `<div><b>${esc(c.name)}</b>${quote(q, j)}</div>`).join('')}<button data-do="shuffle">Show me others</button></section></section>`,
  list: () => `${ask()}${state.solo ? '' : filters()}<div class="line"><p role="status">${state.note || (rows.length ? `${Math.min(state.top, rows.length)} worth calling first${rows.length > state.top ? `, out of ${rows.length} with a reason to call` : ''}` : 'I don’t see a good reason to call anyone yet.')}</p>${state.solo || !rows.length || state.busy || rows.some(r => r.better) ? '' : '<button data-do="sharpen">Improve with AI</button>'}</div>
    ${rows.length || state.note ? '' : active().length && list(p, blank()).length ? `<p class="lead">Your filters are hiding ${many(list(p, blank()).length, 'company', 'companies')} with a reason to call.</p><button data-do="clear">Clear the filters</button>` : `<p class="lead">Try naming the thing itself, like “payroll software” or “office cleaning”. You can also paste a job post you spotted.</p><button data-do="spot">Paste a job post</button>`}
    ${rows.slice(0, state.top).map(card).join('')}${thin()}${rows.length > state.top ? '<button data-do="more">Show more</button>' : ''} ${rows.length ? '<button data-do="csv">Download the list</button>' : ''}
    ${rows.some(r => r.better) ? '<p class="dim">AI wrote these from the clues shown. Check them before you call.</p>' : ''}`,
  saved: () => `<h1>Saved</h1><p class="lead">${rows.length ? 'The companies you kept, with their latest clues.' : 'Nothing here yet. Save a company from your list and it stays on this computer.'}</p>${rows.map(card).join('')}`,
  spot: () => `<h1>What did you spot?</h1><p class="lead">Seen a job post that made you think? Paste it here with the company’s name. Or just name the company and I’ll look for its job board.</p>
    <form id="spot"><label>What do you sell?<input name="sells" value="${esc(state.text)}" required placeholder="Salesforce implementations"></label><label>Company<input name="company" required placeholder="NBCUniversal"></label><label>Job title<input name="title" placeholder="Salesforce Administrator"></label>
    <label class="wide">The job post, or a link to it<textarea name="post" placeholder="Paste the whole post. Links work for Greenhouse, Ashby and Lever."></textarea></label><button class="go">What does it tell me?</button></form><p class="note" role="status">${esc(state.note)}</p>`
}

function show(view = state.view, note = '') {
  const moved = view !== state.view
  state.view = view; state.note = note
  const at = document.activeElement?.dataset || {}
  state.open = $('#filters')?.open ?? state.open
  $('nav').innerHTML = /start|lock/.test(view) ? '' : [['list', 'Your list'], ['spot', 'I spotted something'], ['saved', `Saved (${state.saved.size})`]].map(([k, t]) => `<button data-do="${k}" ${k === view ? 'aria-current="page"' : ''}>${t}</button>`).join('')
  main.className = view; main.innerHTML = views[view]()
  if (moved) scrollTo(0, 0)
  else if (at.g) main.querySelector(`[data-do="${at.do}"][data-g="${at.g}"][data-k="${at.k}"]`)?.focus({ preventScroll: true })
}

const keeps = f => r => (!f.size.length || f.size.includes(r.c.size)) && (!f.industry.length || f.industry.includes(r.c.industry)) && (!f.kind.length || f.kind.some(k => kinds[k][1].test(r.main.kind))) && (r.match >= f.min)
  && (!f.days || (new Date(updated) - new Date(r.main.job.date)) / 864e5 <= f.days) && (!f.place || `${r.main.job.place} ${r.c.place || ''}`.toLowerCase().includes(f.place.toLowerCase()))
function list(p, f = filter) {
  const known = find(companies, p, updated).filter(keeps(f)), young = p.around.length ? [] : fresh.find(newcomers, p.text, updated).filter(keeps(f)).slice(0, 60)
  return [...known.flatMap(r => [r, ...young.splice(0, 1)]), ...young].map(r => ({ ...r, better: state.better.get(r.c.board) })).sort((a, b) => !!b.better - !!a.better || b.match - a.match)
}
function refresh() { state.solo = false; rows = list(p); state.top = 6; show('list') }

function search() {
  run++; state.busy = false
  p = profile(state.text, { chosen: filter.service }); state.top = 6; state.solo = false; state.better.clear()
  rows = list(p); show('list')
}
async function sharpen() {
  const id = ++run
  state.busy = true; show('list', 'Reading the clues. This can take a minute.')
  try {
    const better = await plan(state.text, Object.keys(needs)), next = profile(state.text, { chosen: filter.service, needs: [...new Set([...p.needs, ...(better.needs || [])])].slice(0, 4), words: Array.isArray(better.words) ? better.words : [] })
    const wide = list(next), written = await improve(wide.slice(0, 12), state.text)
    if (id !== run) return
    if (!written.length) throw 0
    state.busy = false; p = next; written.forEach(w => state.better.set(w.c.board, w.better)); rows = list(p); show('list')
  } catch { if (id === run) state.busy = false, show('list', 'The free AI is busy or has hit its daily limit, so this list was built without it.') }
}

async function spot(f) {
  const { sells, company, title, post } = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()])), id = ++run
  state.text = sells; show('spot', 'Reading it...')
  const p1 = profile(sells), known = companies.find(c => c.name.toLowerCase() === company.toLowerCase())
  const raw = /^https?:\S+$/.test(post) ? await open(post).catch(() => 0) : post ? { board: 'spotted', open: 1, jobs: [pasted(post, title, updated)] } : !known && await lookup(company).catch(() => 0)
  const c = raw?.jobs?.length ? prepare({ news: known?.news || [], ...raw, name: company, history: {} }) : !post && known
  if (id !== run) return
  if (!c) return show('spot', post ? 'I couldn’t open that link. Paste the words from the post instead.' : 'I couldn’t find a public job board for them. Paste a job post and I’ll work from that.')
  if (c.board === 'spotted') c.jobs[0].date = ''
  p = p1; const r = spotted(c, p, updated); rows = [r]; state.top = 6; state.solo = true
  show('list', r.loose ? 'Here’s what I can read from it. The link to what you sell is thin, so check it.' : 'Here’s what it tells me')
  const [w] = await improve([r], sells).catch(() => []); if (w && id === run) { rows = [w]; show('list', 'Here’s what it tells me') }
}

const actions = {
  example(d) { let size; [state.text, ...size] = examples[d.i]; filter = { ...blank(), size }; search() },
  pick(d) { const now = d.g === 'service' ? p.needs : filter[d.g]; filter[d.g] = now.includes(d.k) ? now.filter(k => k !== d.k) : [...now, d.k]; d.g === 'service' ? search() : refresh() },
  drop(d) { filter[d.g] = Array.isArray(filter[d.g]) ? filter[d.g].filter(k => k !== d.k) : blank()[d.g]; refresh() },
  clear() { filter = { ...blank(), service: filter.service }; refresh() },
  tag(d) { if (!filter[d.g].includes(d.k)) filter[d.g].push(d.k); state.view === 'list' && state.text ? refresh() : state.text && search(); scrollTo(0, 0) },
  shuffle() { moves.push(...moves.splice(0, 3)); show() },
  spot: () => show('spot'), list: () => !state.text ? show('start') : p?.text === state.text ? refresh() : search(), sharpen, more() { state.top += 6; show() },
  saved() { p ||= profile(state.text || 'what we do'); rows = [...companies.filter(c => state.saved.has(c.board)).map(c => spotted(c, p, updated)), ...newcomers.filter(f => state.saved.has(f.board)).map(f => fresh.read(f, p.text, updated))]; show('saved') },
  save(d, el) { if (!state.saved.delete(d.b)) state.saved.add(d.b); kept.set([...state.saved]); const on = state.saved.has(d.b); el.textContent = on ? 'Saved' : 'Save'; el.setAttribute('aria-pressed', on); $('nav button:last-child').textContent = `Saved (${state.saved.size})` },
  copy: (d, el) => { const t = el.previousElementSibling; return navigator.clipboard.writeText(t.value).then(() => el.textContent = 'Copied', () => t.select()) },
  csv() {
    const cell = v => `"${String(v || '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const lines = rows.map(r => { const t = { ...theory(r, p), ...r.better }; return [r.c.name, r.match ? r.match + '%' : '', sizes[r.c.size]?.[0], r.c.funding, r.c.industry, r.c.offers, t.head, t.why, t.angle, theory(r, p).who, t.ask, r.main.job.title, r.main.job.url] })
    Object.assign(document.createElement('a'), { download: 'deals.csv', href: URL.createObjectURL(new Blob(['\ufeff' + [['Company', 'Match', 'Size (estimate)', 'Funding', 'Industry', 'What they offer', 'Theory (a guess)', 'Why', 'Your way in', 'Who to approach', 'Open with', 'Clue', 'Link'], ...lines].map(r => r.map(cell).join()).join('\n')], { type: 'text/csv' })) }).click()
  }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do](b.dataset, b) })
document.addEventListener('submit', async e => {
  e.preventDefault()
  if (e.target.id === 'spot') return spot(e.target)
  if (e.target.id === 'lock') { e.target.querySelector('button').textContent = 'Checking...'; const problem = await unlock(e.target.querySelector('input').value); return problem ? show('lock', problem) : load() }
  const typed = $('#text').value.trim()
  if (typed !== state.text) filter.service = null
  state.text = typed
  if (profile(state.text).small && !filter.size.length) filter.size = ['s', 'h', 'm']
  search()
})

document.addEventListener('change', e => { if (/^(min|days|place)$/.test(e.target.id)) { filter[e.target.id] = e.target.id === 'place' ? e.target.value.trim() : +e.target.value; refresh() } })

async function load() { try {
  const data = await fetch(/github\.io$/.test(location.hostname) ? 'https://raw.githubusercontent.com/mikegiacco/mikegiacco.github.io/find-deals-data/data.json' : 'data.json').then(r => { if (!r.ok) throw 0; return r.json() })
  updated = data.updated; companies = data.companies.map(prepare); newcomers = (data.fresh || []).map(fresh.prepare)
  moves = companies.flatMap(c => c.jobs.filter(j => (new Date(updated) - new Date(j.date)) / 864e5 < 21).flatMap(j => { const q = j.clues.find(q => q[0] === 'new' && q[2] >= 3); return q && !c.board.startsWith('hn/') && q[1].length < 210 && /[.!]$/.test(q[1]) && q[1].match(/\b(we|our|is|are)\b/i) ? [[c, j, q[1], q[2] + /director|head|vp|chief|lead/i.test(j.title)]] : [] }).sort((a, b) => b[3] - a[3]).slice(0, 1)).map(m => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map(m => m[1])
  show('start')
} catch (e) { console.error(e); main.innerHTML = '<h1>Find Deals</h1><p class="lead">The clues didn’t load. Refresh the page to try again.</p>' } }
signedIn() ? load() : show('lock')
