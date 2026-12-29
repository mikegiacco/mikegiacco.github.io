import { needs, tools, classify } from './needs.js'
import { boards, news } from './boards.js'

const $ = s => document.querySelector(s), main = $('main')
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const web = u => /^https?:/.test(u) ? esc(u) : '#'
const day = (d, year) => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...year && { year: 'numeric' } })
const many = (n, one, more = one + 's') => `${n.toLocaleString()} ${n === 1 ? one : more}`
const topics = [['layoffs', /lay(s|ing)? ?off|layoffs|cuts? .*(staff|jobs|headcount|workforce|%)/i], ['new funding', /rais(es|ed)|series [a-h]\b|valu/i], ['a buyout', /acqui|buy/i], ['growth', /expand|ipo|public|open/i]]
const topic = c => topics.find(([, r]) => r.test(c.news?.[0]?.title))?.[0]
const store = { get: () => { try { return JSON.parse(localStorage.deals || '[]') } catch { return [] } }, set: v => { try { localStorage.deals = JSON.stringify(v) } catch {} } }
const state = { text: '', picked: new Set(), tools: [], place: '', view: 'start', open: null, saved: new Set(store.get()), note: '' }
let companies = [], updated, shown = []

const age = d => (new Date(updated) - new Date(d)) / 864e5
const ready = c => ({ ...c, jobs: c.jobs.map(([title, place, date, url, t]) => ({ title, place, date, url, tools: t, need: classify(title), fresh: age(date) <= 30 })) })
const weeks = jobs => { const n = Array(12).fill(0); jobs.forEach(j => { const w = Math.floor(age(j.date) / 7); if (w >= 0 && w < 12) n[11 - w]++ }); return n }
const bars = (jobs, label) => { const w = weeks(jobs), top = Math.max(...w, 1); return `<div class="bars" role="img" aria-label="${label}: ${w.join(', ')}">${w.map(n => `<i style="height:${n / top * 100}%"></i>`).join('')}</div>` }
const tally = jobs => Object.entries(jobs.reduce((o, j) => (j.need && (o[j.need] = (o[j.need] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1])

function read(text) {
  state.text = text
  state.picked = new Set(Object.keys(needs).filter(k => needs[k].sells.test(text)))
  state.tools = tools.flatMap((t, i) => new RegExp(`\\b${t}\\b`, 'i').test(text) ? [i] : [])
}

function rank() {
  const place = state.place.toLowerCase()
  shown = companies.map(c => {
    const jobs = c.jobs.filter(j => j.place.toLowerCase().includes(place))
    const named = j => state.tools.some(t => j.tools.includes(t))
    const hits = jobs.filter(j => state.picked.has(j.need) || named(j)).sort((a, b) => named(b) - named(a) || b.date.localeCompare(a.date))
    const weight = hits.reduce((n, j) => n + (j.fresh ? 1 : .25) * (named(j) ? 2 : 1), 0)
    return { c, jobs, hits, fresh: hits.filter(j => j.fresh).length, score: weight * hits.length / (jobs.length || 1) }
  }).filter(r => r.hits.length && (state.view !== 'saved' || state.saved.has(r.c.board))).sort((a, b) => b.score - a.score)
}

const pitch = ({ c, hits }) => {
  const k = (tally(hits.filter(j => state.picked.has(j.need)))[0] || tally(hits)[0] || ['product'])[0], n = needs[k], mine = hits.filter(j => j.need === k), job = mine[0] || hits[0]
  return { ...n, k, job, count: mine.length || hits.length, tool: state.tools.find(t => hits.some(j => j.tools.includes(t))) }
}
const email = r => { const p = pitch(r); return `Hi [first name],

I saw ${r.c.name} is hiring ${/^[aeiou]/i.test(p.job.title) ? 'an' : 'a'} ${p.job.title}${p.count > 1 ? `, one of ${p.count} similar roles posted since ${day(p.count > 1 ? r.hits.filter(j => j.need === p.k).at(-1)?.date || p.job.date : p.job.date)}` : ''}. When I see that, it often means there’s more work than the team can cover right now.

${p.ask}

We help with ${state.text || p.name.toLowerCase()}. If that’s on your list, could we talk for 15 minutes next week?

[Your name]` }

const ask = big => `<form id="sell" class="${big ? 'big' : ''}"><label for="text">I sell</label><input id="text" value="${esc(state.text)}" placeholder="${big ? 'payroll software, forklifts, security training...' : ''}" autocomplete="off" required><button class="go">Find deals</button></form>`

const detail = r => {
  if (!r) return '<aside class="empty"><p>Pick a company to see why it’s here.</p></aside>'
  const { c, jobs, hits } = r, p = pitch(r), all = tally(jobs), top = all[0]?.[1] || 1, fresh = jobs.filter(j => j.fresh).length
  const past = Object.entries(c.history || {}).sort(), [d0, n0] = past.find(([d]) => age(d) <= 90) || [], move = c.open - n0
  const used = tools.map((t, i) => [t, jobs.filter(j => j.tools.includes(i))]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length).slice(0, 8)
  return `<aside aria-label="${esc(c.name)}"><button class="back" data-do="back">Back to the list</button><div class="top"><h2 tabindex="-1">${esc(c.name)}</h2><button data-do="save" data-b="${esc(c.board)}" aria-pressed="${state.saved.has(c.board)}">${state.saved.has(c.board) ? 'Saved' : 'Save'}</button></div>
    <div class="facts"><p><b>${c.open.toLocaleString()}</b>open jobs</p><p><b>${fresh.toLocaleString()}</b>posted in the last 30 days</p><p><b>${hits.length.toLocaleString()}</b>fit what you sell</p></div>
    ${age(d0) >= 14 ? `<p>${move ? `${move > 0 ? 'Up' : 'Down'} ${many(Math.abs(move), 'open job')}` : 'No change'} since ${day(d0)}.</p>` : ''}
    <section class="guess"><small>Our guess at the need</small><h3>${p.name}</h3><p>${p.guess}</p>${p.tool != null ? `<p>Their job posts mention ${tools[p.tool]}.</p>` : ''}<h4>Who to call</h4><p>${p.who}</p><h4>Ask this first</h4><p class="ask">${p.ask}</p></section>
    <h3>The proof</h3><ul class="proof">${hits.slice(0, 6).map(j => `<li><a href="${web(j.url)}" target="_blank" rel="noopener">${esc(j.title)}</a><span>${esc(j.place)}${j.place ? '. ' : ''}Posted ${day(j.date, 1)}</span></li>`).join('')}</ul>${hits.length > 6 ? `<p class="dim">And ${hits.length - 6} more.</p>` : ''}
    ${c.news?.length ? `<h3>In the news</h3><ul class="proof">${c.news.map(n => `<li><a href="${web(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a><span>${esc(new URL(n.url).hostname.replace('www.', ''))}. Shared ${day(n.date, 1)}</span></li>`).join('')}</ul>` : ''}
    <h3>What they’re hiring for</h3><div class="mix">${all.slice(0, 7).map(([k, n]) => `<div class="${state.picked.has(k) ? 'on' : ''}"><span>${needs[k].name}</span><i style="width:${n / top * 100}%"></i><b>${n}</b></div>`).join('')}</div>
    <h3>When they posted</h3>${bars(jobs, 'Open jobs by week posted, last 12 weeks')}<p class="dim">Last 12 weeks, by week. Only jobs that are still open.</p>
    ${used.length ? `<h3>Tools their job posts mention</h3><p class="tags">${used.map(([t, js]) => `<a href="${web(js[0].url)}" target="_blank" rel="noopener">${t} <b>${js.length}</b></a>`).join('')}</p>` : ''}
    <h3>First email</h3><textarea aria-label="First email">${esc(email(r))}</textarea><button data-do="copy">Copy email</button>
    <p class="dim">Jobs come from ${esc(c.name)}’s own public job board, checked ${day(c.checked, 1)}. The need is a guess from the job titles, so check it on the call. Matches only count jobs posted in the last four months.</p></aside>`
}

const views = {
  start: () => { const fresh = companies.flatMap(c => c.jobs.filter(j => j.fresh)), all = tally(fresh), top = all[0][1]
    return `<section class="hero"><div><h1>Find Deals</h1><p>Companies post their problems as job ads. Say what you sell and see who’s hiring for the problem you solve.</p>${ask(1)}</div>
      <section class="now"><h2>What ${companies.length} companies started hiring for in the last 30 days</h2>${all.slice(0, 9).map(([k, n]) => `<button data-do="need" data-k="${k}" data-only="1"><span>${needs[k].name}</span><b>${n.toLocaleString()}</b><i style="width:${n / top * 100}%"></i></button>`).join('')}<p>Jobs checked ${day(updated, 1)}</p></section></section>` },
  list: () => { rank()
    const r = shown.find(r => r.c.board === state.open) || (innerWidth > 960 && shown[0])
    return `${ask()}<div class="needs" role="group" aria-label="Needs you can solve">${Object.entries(needs).sort(([a], [b]) => state.picked.has(b) - state.picked.has(a)).map(([k, n]) => `<button data-do="need" data-k="${k}" aria-pressed="${state.picked.has(k)}">${n.name}</button>`).join('')}</div>
      <div class="tools"><p role="status">${state.note || (shown.length ? `${many(shown.length, 'company', 'companies')} with a likely need` : state.picked.size ? 'No matches. Try another place or pick another need.' : 'I couldn’t match that to a need. Pick the ones you solve above.')}</p>
      <form id="place"><input aria-label="Place" placeholder="City, state or remote" value="${esc(state.place)}"><button>Filter</button></form><form id="lookup"><input aria-label="Add a company" placeholder="Company or job board link"><button>Add a company</button></form></div>
      <div class="desk"><ol>${shown.slice(0, 60).map(x => { const p = pitch(x); return `<li><button data-do="open" data-b="${esc(x.c.board)}" ${r && x.c === r.c ? 'aria-current="true"' : ''}><span><b>${esc(x.c.name)}</b><em>${p.name}</em><small>${x.fresh ? `${many(x.fresh, 'matching job')} in the last 30 days` : `${many(x.hits.length, 'matching job')}, none in the last 30 days`}${topic(x.c) ? `<br>In the news: ${topic(x.c)}` : ''}</small></span>${bars(x.hits, 'Matching jobs by week posted')}</button></li>` }).join('')}</ol>${detail(r)}</div>
      ${shown.length ? `<p class="dim">Ranked by how many matching jobs are new, and how much of their hiring that is. ${shown.length > 60 ? 'Showing the top 60. ' : ''}</p><button data-do="csv">Download the list</button>` : ''}` },
  saved: () => views.list()
}

function show(view = state.view, note = '') {
  const moved = view !== state.view
  state.view = view; state.note = note
  $('nav').innerHTML = view === 'start' ? '' : [['list', 'All matches'], ['saved', `Saved (${state.saved.size})`]].map(([k, t]) => `<button data-do="go" data-v="${k}" ${k === view ? 'aria-current="page"' : ''}>${t}</button>`).join('')
  const at = $('.desk ol')?.scrollTop
  main.className = view; main.innerHTML = views[view]()
  if (moved) scrollTo(0, 0); else if (at) $('.desk ol').scrollTop = at
}

const actions = {
  go: d => show(d.v),
  need(d) { if (d.only) { state.text = ''; state.tools = []; state.picked = new Set([d.k]) } else if (!state.picked.delete(d.k)) state.picked.add(d.k); show(state.view === 'start' ? 'list' : state.view); if (!d.only) $(`.needs [data-k="${d.k}"]`).focus() },
  open(d) { state.open = d.b; show(); if (innerWidth <= 960) $('aside').scrollIntoView(); $('aside h2').focus({ preventScroll: true }) },
  back: () => { const b = $('.desk [aria-current]'); b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }) },
  save(d) { if (!state.saved.delete(d.b)) state.saved.add(d.b); store.set([...state.saved]); state.open = d.b; show(); $('[data-do="save"]')?.focus() },
  copy: (d, el) => navigator.clipboard.writeText($('textarea').value).then(() => el.textContent = 'Copied', () => $('textarea').select()),
  csv() {
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const rows = shown.map(r => { const p = pitch(r); return [r.c.name, p.name, r.hits.length, r.fresh, p.who, p.job.title, p.job.date, p.job.url] })
    const a = Object.assign(document.createElement('a'), { download: 'deals.csv', href: URL.createObjectURL(new Blob(['\ufeff' + [['Company', 'Likely need (guess)', 'Matching jobs', 'New in 30 days', 'Who to call', 'Example job', 'Posted', 'Link'], ...rows].map(r => r.map(cell).join()).join('\n')], { type: 'text/csv' })) })
    a.click()
  }
}

async function lookup(v) {
  const link = v.match(/(greenhouse|ashby|lever)[^/]*\/(?:embed\/job_board\?for=)?([^/?#&]+)/i), id = link ? decodeURIComponent(link[2]) : v.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!id) return
  show(state.view, 'Looking for their job board...')
  for (const site of link ? [link[1].toLowerCase()] : Object.keys(boards)) {
    const board = `${site}/${id}`, jobs = await boards[site](id).catch(() => [])
    if (!jobs.length) continue
    const name = link ? id[0].toUpperCase() + id.slice(1) : v, was = companies.find(c => c.board === board)
    if (!was) companies.push(ready({ board, name, open: jobs.length, checked: new Date().toISOString().slice(0, 10), news: await news(name).catch(() => []), jobs: jobs.filter(j => j.date && age(j.date) <= 120).map(j => [j.title, j.place, j.date, j.url, j.tools]) }))
    state.open = board; state.view = 'list'; rank()
    return show('list', shown.some(r => r.c.board === board) ? `Added ${esc(was?.name || name)}` : `${esc(was?.name || name)} has ${many(jobs.length, 'open job')}, but nothing recent that fits what you sell`)
  }
  show(state.view, 'I couldn’t find a public job board for that. It works for companies on Greenhouse, Ashby or Lever.')
}

document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do](b.dataset, b) })
document.addEventListener('submit', e => {
  e.preventDefault()
  const v = e.target.querySelector('input').value.trim()
  if (e.target.id === 'lookup') return v && lookup(v)
  if (e.target.id === 'place') state.place = v
  else { read(v); state.open = null }
  show(state.view === 'start' ? 'list' : state.view)
})

const source = /github\.io$/.test(location.hostname) ? 'https://raw.githubusercontent.com/mikegiacco/mikegiacco.github.io/find-deals-data/data.json' : 'data.json'
try {
  const data = await fetch(source).then(r => { if (!r.ok) throw 0; return r.json() })
  updated = data.updated; companies = data.companies.map(ready); show()
} catch { main.innerHTML = '<h1>Find Deals</h1><p class="lead">The job list didn’t load. Refresh the page to try again.</p>' }
