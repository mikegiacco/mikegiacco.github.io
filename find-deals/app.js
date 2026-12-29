import { needs } from './needs.js'
import { profile, prepare, find, spotted, theory, many, day } from './sellers.js'
import * as fresh from './fresh.js'
import { open, lookup, pasted } from './boards.js'
import { saved as signedIn, unlock, plan, improve } from './ai.js'

const $ = s => document.querySelector(s), main = $('main')
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const web = u => /^https?:/.test(u) ? esc(u) : ''
const kept = { get: () => { try { return JSON.parse(localStorage.deals || '[]') } catch { return [] } }, set: v => { try { localStorage.deals = JSON.stringify(v) } catch {} } }
const state = { text: '', size: 'any', view: 'start', top: 6, note: '', smart: false, saved: new Set(kept.get()) }
let companies = [], newcomers = [], updated, rows = [], p, moves = [], run = 0

const examples = [['Salesforce implementations', 'any'], ['a small CRM system', 's'], ['TV and film production', 'any'], ['forklifts', 'any'], ['recruiting services', 's']]
const sizes = { any: 'any size', n: 'brand-new businesses', s: 'small companies', m: 'mid-size companies', l: 'big companies' }
const link = (u, t) => web(u) ? `<a href="${web(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)
const source = j => `${link(j.url, j.title)}${j.date ? `, ${j.record ? 'dated' : 'posted'} ${day(j.date)}` : ''}`
const quote = (q, j) => `<blockquote>${esc(q)}<cite>${source(j)}</cite></blockquote>`

const ask = () => `<form id="sell"><label for="text">I sell</label><input id="text" value="${esc(state.text)}" placeholder="anything: a CRM, forklifts, TV production" autocomplete="off" required>
  <label for="size">to</label><select id="size">${Object.entries(sizes).map(([k, t]) => `<option value="${k}" ${k === state.size ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="go">Find deals</button></form>`

const card = (r, i) => {
  const t = { ...theory(r, p), ...r.better }, { c } = r, j = r.main.job, more = r.found.filter(f => f !== r.main && f.kind !== 'wait' || f.quote && f !== r.main), old = r.found.find(f => f.kind === 'wait')
  return `<article aria-label="${esc(c.name)}"><div class="idea"><p class="name"><b>${esc(c.name)}</b><button data-do="save" data-b="${esc(c.board)}" aria-pressed="${state.saved.has(c.board)}">${state.saved.has(c.board) ? 'Saved' : 'Save'}</button></p>
    <h2>${esc(t.head)}</h2><p class="why">${esc(r.better ? t.why : `${r.main.text} ${old ? old.text + ' ' : ''}${t.why}`)}</p>
    ${r.main.quote ? quote(r.main.quote, j) : `<p class="from">From ${source(j)}</p>`}
    ${more.length ? `<h3>What else points this way</h3><ul>${more.map(f => `<li>${esc(f.text)}${f.quote && f.quote !== r.main.quote ? quote(f.quote, f.job) : ''}</li>`).join('')}</ul>` : ''}
    <p class="dim">${c.fresh ? `${c.place ? `${esc(c.place)}. ` : ''}From public records, so there’s no job post behind it.` : c.board.startsWith('hn/') ? `Found in a Hacker News hiring thread${c.stage ? '' : '. Size unknown, probably small'}.` : c.board === 'spotted' ? 'From the post you pasted.' : `${many(c.open, 'open job')} on their own job board${c.checked ? `, checked ${day(c.checked)}` : ''}.`}</p></div>
    <div class="play"><small>Our guess, not a fact</small><h3>Your way in</h3><p>${esc(t.angle)}</p><h3>Who to approach</h3><p>${esc(theory(r, p).who)}</p><h3>Open with this</h3><p class="ask">${esc(t.ask)}</p><h3>What could make this wrong</h3><p>${esc(t.wrong)}</p>
      <details><summary>First email</summary><textarea aria-label="First email to ${esc(c.name)}">${esc(t.mail)}</textarea><button data-do="copy">Copy email</button></details></div></article>`
}

const thin = () => {
  if (state.view !== 'list' || rows.length > 5 || !/^[sml]$/.test(state.size)) return ''
  const next = Object.keys(sizes).filter(k => /[sml]/.test(k) && k !== state.size).map(k => [k, find(companies, p, k, updated).length]).filter(x => x[1])
  return next.length ? `<p class="more">I’d rather show you ${rows.length ? 'a few' : 'none'} than pad the list. ${next.map(([k, n]) => `<button data-do="size" data-k="${k}">See ${n} ${n === 1 ? sizes[k].replace('companies', 'company') : sizes[k]}</button>`).join(' ')}</p>` : ''
}

const views = {
  start: () => `<section class="hero"><div><h1>Find Deals</h1><p>Companies give away their plans in the jobs they post, the licenses they get and the work they win. Say what you sell and get a short list worth calling, with the reason why.</p>${ask()}
      <p class="try">Try ${examples.map(([t], i) => `<button data-do="example" data-i="${i}">${t}</button>`).join('')}</p><button class="ghost" data-do="spot">I spotted something myself</button></div>
    <section class="moves" aria-label="Clues from this week"><h2>What companies are giving away right now</h2>${moves.slice(0, 3).map(([c, j, q]) => `<div><b>${esc(c.name)}</b>${quote(q, j)}</div>`).join('')}<button data-do="shuffle">Show me others</button></section></section>`,
  list: () => `${ask()}<div class="line"><p role="status">${state.note || (rows.length ? `${Math.min(state.top, rows.length)} worth calling first${rows.length > state.top ? `, out of ${rows.length} with a reason to call` : ''}` : 'I don’t see a good reason to call anyone yet.')}</p>${signedIn() ? '' : `<form id="lock"><input type="password" aria-label="Password" placeholder="Password for AI" autocomplete="current-password" required><button>Turn on AI</button></form>`}</div>
    ${rows.length || state.note ? '' : `<p class="lead">Try naming the thing itself, like “payroll software” or “office cleaning”, or pick any size. You can also paste a job post you spotted.</p><button data-do="spot">Paste a job post</button>`}
    ${rows.slice(0, state.top).map(card).join('')}${thin()}${rows.length > state.top ? '<button data-do="more">Show more</button>' : ''} ${rows.length ? '<button data-do="csv">Download the list</button>' : ''}
    ${state.smart ? '<p class="dim">AI wrote these from the clues shown. Check them before you call.</p>' : ''}`,
  saved: () => `<h1>Saved</h1><p class="lead">${rows.length ? 'The companies you kept, with their latest clues.' : 'Nothing here yet. Save a company from your list and it stays on this computer.'}</p>${rows.map(card).join('')}`,
  spot: () => `<h1>What did you spot?</h1><p class="lead">Seen a job post that made you think? Paste it here with the company’s name. Or just name the company and I’ll look for its job board.</p>
    <form id="spot"><label>What do you sell?<input name="sells" value="${esc(state.text)}" required placeholder="Salesforce implementations"></label><label>Company<input name="company" required placeholder="NBCUniversal"></label><label>Job title<input name="title" placeholder="Salesforce Administrator"></label>
    <label class="wide">The job post, or a link to it<textarea name="post" placeholder="Paste the whole post. Links work for Greenhouse, Ashby and Lever."></textarea></label><button class="go">What does it tell me?</button></form><p class="note" role="status">${esc(state.note)}</p>`
}

function show(view = state.view, note = '') {
  const moved = view !== state.view
  state.view = view; state.note = note
  $('nav').innerHTML = view === 'start' ? '' : [['list', 'Your list'], ['spot', 'I spotted something'], ['saved', `Saved (${state.saved.size})`]].map(([k, t]) => `<button data-do="${k}" ${k === view ? 'aria-current="page"' : ''}>${t}</button>`).join('')
  main.className = view; main.innerHTML = views[view]()
  if (moved) scrollTo(0, 0)
}

function list(p) {
  const known = state.size === 'n' ? [] : find(companies, p, state.size, updated), young = /[ml]/.test(state.size) || p.around.length ? [] : fresh.find(newcomers, p.text).slice(0, 60), step = state.size === 's' ? 1 : 2
  return [...known.flatMap((r, i) => (i + 1) % step ? [r] : [r, ...young.splice(0, 1)]), ...young]
}

async function search(extra) {
  const id = ++run
  p = profile(state.text, extra); state.top = 6; state.smart = false
  rows = list(p); show('list')
  if (!signedIn() || extra) return
  show('list', 'Reading the clues. This can take a minute.')
  try {
    const better = await plan(state.text, Object.keys(needs)), next = profile(state.text, { needs: [...new Set([...p.needs, ...(better.needs || [])])].slice(0, 4), words: Array.isArray(better.words) ? better.words : [] })
    const wide = list(next), written = await improve(wide.slice(0, 12), state.text)
    if (id !== run) return
    if (!written.length) throw 0
    p = next; rows = [...written, ...wide.filter(r => !written.some(w => w.c === r.c))]; state.top = written.length; state.smart = true; show()
  } catch { if (id === run) show('list', 'The free AI is busy or has hit its daily limit, so this list was built without it.') }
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
  p = p1; const r = spotted(c, p, updated); rows = [r]; state.top = 6; state.smart = false
  show('list', r.loose ? 'Here’s what I can read from it. The link to what you sell is thin, so check it.' : 'Here’s what it tells me')
  if (signedIn()) { const [w] = await improve([r], sells).catch(() => []); if (w && id === run) { rows = [w]; state.smart = true; show('list', 'Here’s what it tells me') } }
}

const actions = {
  example(d) { [state.text, state.size] = examples[d.i]; search() },
  size(d) { state.size = d.k; search(); scrollTo(0, 0) },
  shuffle() { moves.push(...moves.splice(0, 3)); show() },
  spot: () => show('spot'), list: () => state.text ? search() : show('start'), more() { state.top += 6; show() },
  saved() { p ||= profile(state.text || 'what we do'); rows = [...companies.filter(c => state.saved.has(c.board)).map(c => spotted(c, p, updated)), ...newcomers.filter(f => state.saved.has(f.board)).map(f => fresh.read(f, p.text))]; show('saved') },
  save(d, el) { if (!state.saved.delete(d.b)) state.saved.add(d.b); kept.set([...state.saved]); const on = state.saved.has(d.b); el.textContent = on ? 'Saved' : 'Save'; el.setAttribute('aria-pressed', on); $('nav button:last-child').textContent = `Saved (${state.saved.size})` },
  copy: (d, el) => { const t = el.previousElementSibling; return navigator.clipboard.writeText(t.value).then(() => el.textContent = 'Copied', () => t.select()) },
  csv() {
    const cell = v => `"${String(v || '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const lines = rows.map(r => { const t = { ...theory(r, p), ...r.better }; return [r.c.name, t.head, t.why, t.angle, theory(r, p).who, t.ask, r.main.job.title, r.main.job.url] })
    Object.assign(document.createElement('a'), { download: 'deals.csv', href: URL.createObjectURL(new Blob(['\ufeff' + [['Company', 'Theory (a guess)', 'Why', 'Your way in', 'Who to approach', 'Open with', 'Clue', 'Link'], ...lines].map(r => r.map(cell).join()).join('\n')], { type: 'text/csv' })) }).click()
  }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do](b.dataset, b) })
document.addEventListener('submit', async e => {
  e.preventDefault()
  if (e.target.id === 'spot') return spot(e.target)
  if (e.target.id === 'lock') { e.target.querySelector('button').textContent = 'Checking...'; const problem = await unlock(e.target.querySelector('input').value); return problem ? show('list', problem) : search() }
  state.text = $('#text').value.trim(); state.size = $('#size').value
  if (profile(state.text).small && state.size === 'any') state.size = 's'
  search()
})

try {
  const data = await fetch(/github\.io$/.test(location.hostname) ? 'https://raw.githubusercontent.com/mikegiacco/mikegiacco.github.io/find-deals-data/data.json' : 'data.json').then(r => { if (!r.ok) throw 0; return r.json() })
  updated = data.updated; companies = data.companies.map(prepare); newcomers = (data.fresh || []).map(fresh.prepare)
  moves = companies.flatMap(c => c.jobs.filter(j => (new Date(updated) - new Date(j.date)) / 864e5 < 21).flatMap(j => { const q = j.clues.find(q => q[0] === 'new' && q[2] >= 3); return q && !c.board.startsWith('hn/') && q[1].length < 210 && /[.!]$/.test(q[1]) && q[1].match(/\b(we|our|is|are)\b/i) ? [[c, j, q[1], q[2] + /director|head|vp|chief|lead/i.test(j.title)]] : [] }).sort((a, b) => b[3] - a[3]).slice(0, 1)).map(m => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map(m => m[1])
  show()
} catch (e) { console.error(e); main.innerHTML = '<h1>Find Deals</h1><p class="lead">The clues didn’t load. Refresh the page to try again.</p>' }
