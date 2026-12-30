import { kinds } from './kinds.js'
import { plan, moment, names, why, gaps, list } from './plan.js'
import { esc, cash, back, steps, sceneHTML } from './screens.js'
import { example } from './example.js'
import { improve } from './ai.js'
import { address, saved, unlock } from '../call-prepper/ai.js'
import { read } from '../call-prepper/read.js'

const $ = s => document.querySelector(s), main = $('main')
const blank = () => ({ company: '', offer: '', thing: '', examples: '', goal: '', notes: '', people: [], moments: [], words: {}, ticks: {}, gaps: [], rest: [] })
const load = x => { const s = { ...blank(), ...structuredClone(x) }; plan(s); return s }
const sample = load(example)
let state = blank(), built, view = 'start', at = 0, step = 0, edit = false, note = ''
const shown = () => state.moments.filter(m => m.in)

const field = (key, label, hint) => `<label>${label}<input data-set="${key}" value="${esc(state[key])}" placeholder="${hint}"></label>`
const card = (m, i, n) => `<article class="moment"><div class="n">${i + 1}</div><div><p class="kind">${kinds[m.kind].name}</p>
    ${m.lines.map(l => `<blockquote>${esc(l.text)}${l.who ? `<cite>${esc(l.who)}</cite>` : ''}</blockquote>`).join('')}
    <label>They’ll say yes when they see<textarea data-m="${m.kind}" data-k="see">${esc(m.see)}</textarea></label><p class="why">${esc(why(state, m))}</p></div>
  <div class="tools"><button data-do="move" data-k="${m.kind}" data-v="-1" ${i ? '' : 'disabled'}>Move up</button><button data-do="move" data-k="${m.kind}" data-v="1" ${i < n - 1 ? '' : 'disabled'}>Move down</button><button data-do="cut" data-k="${m.kind}">Leave it out</button>
    ${kinds[m.kind].real ? '' : `<label class="check"><input type="checkbox" data-m="${m.kind}" data-k="real" ${m.real ? 'checked' : ''}>I’ll show the real thing here</label>`}</div></article>`

const views = {
  lock: () => `<section class="hero"><div><h1>Demo Builder</h1><p>This one’s private. Enter the password to open it.</p>
    <form id="lock"><input type="password" aria-label="Password" autocomplete="current-password" required><button class="go">Open</button></form><p class="note" role="alert">${esc(note)}</p></div></section>`,
  start: () => `<section class="hero"><div><h1>Demo Builder</h1><p>Start with what the client told you. Get a clickable demo of the few things they need to see to say yes, in the right order.</p>
    <button class="go" data-do="new">Build my demo</button><button data-do="example">See an example</button></div>
    <div class="fan" aria-hidden="true" inert>${[[4, 2], [2, 1], [1, 1]].map(([i, n]) => sceneHTML(sample, i, n)).join('')}</div></section>`,
  context: () => `<h1>What did they tell you?</h1><p class="lead">Paste your notes, an email or a call transcript. Start a line with a name, like “Dana (Operations): ...”, and it keeps track of who said what.</p>
    <div class="split"><section class="drop"><label>What they said<textarea id="notes" data-set="notes" placeholder="Dana (Operations): We only find out when it’s too late.&#10;Tom (Finance): It costs us about $4,000 a month.">${esc(state.notes)}</textarea></label>
      <label class="file">Add a file: PDF, Word, PowerPoint or text<input type="file" multiple accept=".pdf,.docx,.pptx,.txt,.md,.csv,.vtt,.srt"></label></section>
    <section class="drop side">${field('company', 'Who’s it for?', 'Company name')}${field('offer', 'What are you selling?', 'Your product or service')}${field('thing', 'What do they deal with every day?', 'Orders, patients, shipments, invoices')}
      <label>A few real examples, one per line<textarea data-set="examples" placeholder="These fill the demo, so it looks like their day">${esc(state.examples)}</textarea></label>${field('goal', 'What should they say yes to?', 'A two-week trial')}</section></div>
    <p class="note" role="status">${esc(note)}</p><button class="go" data-do="plan">Next: what they need to see</button>`,
  plan: () => { const on = shown(), out = state.moments.filter(m => !m.in), rest = Object.keys(kinds).filter(k => !state.moments.some(m => m.kind === k)), missing = [...gaps(state), ...state.gaps].slice(0, 6)
    return `<div class="bar"><h1>What they need to see</h1>${address ? `<button data-do="ai">Improve with AI</button>` : ''}<button class="go" data-do="demo" ${on.length ? '' : 'disabled'}>Open the demo</button></div>
    <p class="lead">${on.length ? `${on.length === 1 ? 'One thing' : `${on.length} things`} to show${state.company.trim() ? ` ${esc(state.company)}` : ''}, in this order.` : 'I couldn’t find a clear need in those notes. Add more of what they said, or pick from the list below.'}</p><p class="note" role="status">${esc(note)}</p>
    ${state.people.length ? `<fieldset class="boss"><legend>Who has the final say?</legend>${state.people.map((p, i) => `<label><input type="checkbox" data-boss="${i}" ${p.last ? 'checked' : ''}><span>${esc(p.name)}${p.role ? `, ${esc(p.role)}` : ''}</span></label>`).join('')}</fieldset>` : ''}
    ${on.map((m, i) => card(m, i, on.length)).join('')}
    <div class="two"><section class="drop"><h2>Leave these out</h2>${out.map(m => `<p class="leave"><b>${kinds[m.kind].name}</b>${esc(why(state, m))}<button data-do="add" data-k="${m.kind}">Put it in</button></p>`).join('')}
      ${rest.length ? `<p class="leave">They didn’t bring these up, so don’t either.</p>${rest.map(k => `<button data-do="add" data-k="${k}">${kinds[k].name}</button>`).join('')}` : ''}
      ${state.rest.length ? `<details><summary>What I didn’t use (${state.rest.length})</summary>${state.rest.map((l, i) => `<p class="leave">${esc(l.text)}<button data-do="use" data-i="${i}">Show them something for this</button></p>`).join('')}</details>` : ''}</section>
    <section class="gaps"><h2>${missing.length ? 'Find out before the demo' : 'You know enough to run this demo'}</h2><ul>${missing.map(([g, q]) => `<li>${esc(g)}<b>Ask: “${esc(q)}”</b></li>`).join('')}</ul></section></div>` },
  demo: () => { const on = shown(), m = on[at - 1], k = m && kinds[m.kind], last = on.length + 1
    const cue = (t, x) => x ? `<h2>${t}</h2>${x}` : ''
    return `<div class="bar"><h1>${esc(state.company.trim() || 'Your demo')}</h1><button data-do="edit" aria-pressed="${edit}" ${m && !m.real ? '' : 'disabled'}>${edit ? 'Done editing' : 'Change the words'}</button><button class="go" data-do="present">Present</button></div><p class="note" role="status">${esc(note)}</p>
    <div class="desk"><div><div id="stage">${sceneHTML(state, at, step, edit)}</div>
      <div class="move"><button data-do="go" data-i="${at - 1}" ${at ? '' : 'disabled'}>Back</button><span>${at + 1} of ${last + 1}</span><button data-do="go" data-i="${at + 1}" ${at < last ? '' : 'disabled'}>Next</button></div>
      <div class="path">${['Open', ...on.map(x => kinds[x.kind].name), 'Get the yes'].map((t, i) => `<button data-do="go" data-i="${i}" ${i === at ? 'aria-current="true"' : ''}>${t}</button>`).join('')}</div></div>
      <aside><p class="dim">Only you see this side. Present hides it.</p>${m ? cue('Say this first', `<p class="land">${esc(m.say)}</p>`) + cue('Then do this', `<ol>${(m.real ? ['Show the real thing', 'Say nothing until it’s done'] : k.click || []).map(c => `<li>${c}</li>`).join('')}</ol>`) + cue('Ask, then wait', `<p class="land">${esc(m.ask)}</p>`) + cue('Skip', `<p>${k.skip}</p>`)
        : at ? cue('Say this first', '<p class="land">You gave me this list. Let’s go through it together.</p>') + cue('Then do this', '<ol><li>Read each line and let them answer</li><li>Click what they say, even if it’s “not yet”</li><li>Ask for the next step</li></ol>') + '<button class="go" data-do="after">Write the follow-up</button>'
        : cue('Say this first', '<p class="land">These are the things you told me you’d need to see. What did I miss?</p>') + cue('Then do this', '<ol><li>Let them add to it or change the order</li><li>Skip your company history</li></ol>')}</aside></div>` },
  after: () => { const on = shown(), yes = on.filter(m => state.ticks[m.kind] === 'yes'), no = on.filter(m => state.ticks[m.kind] !== 'yes')
    return `<h1>${on.length && !no.length ? 'They’ve seen all of it' : `${yes.length} of ${on.length} settled`}</h1><p class="lead">${no.length ? 'Here’s what’s between you and a yes, and an email that says so.' : 'Send this while it’s fresh, and ask for the next step.'}</p>
    <div class="two"><section class="gaps"><h2>${no.length ? 'Still open' : 'Nothing left open'}</h2><ul>${no.map(m => `<li>${esc(m.see)}<b>Ask${names(m).length ? ` ${esc(list(names(m)))}` : ''}: “What would you need to see to settle this?”</b></li>`).join('')}</ul></section>
      <section class="drop"><h2>Follow-up email</h2><textarea id="mail" aria-label="Follow-up email">${esc(mail(yes, no))}</textarea><button class="go" data-do="copy">Copy it</button><span class="note" role="status"> ${esc(note)}</span></section></div>` }
}
const mail = (yes, no) => { const line = m => `- ${m.see}`
  return ['Hi everyone,', 'Thanks for your time today.', yes.length && `You said you’ve now seen:\n${yes.map(line).join('\n')}`, no.length && `Still open:\n${no.map(line).join('\n')}\nWhat would you need to see to settle ${no.length > 1 ? 'these' : 'this'}?`,
    shown().some(m => m.kind === 'money') && state.ticks.money === 'yes' && `Using the numbers we went through, this costs you about ${cash(state.math)} a year. If ${state.math.share}% of it went away, that’s about ${back(state.math)}.`,
    state.goal.trim() && `The next step we talked about: ${state.goal.trim()}. Does ${no.length ? 'that still make sense once the open points are settled' : 'next week work to get it started'}?`, 'Thanks,\n[Your name]'].filter(Boolean).join('\n\n') }

function show(next = view, message = '') {
  const moved = next !== view
  view = next; note = message
  $('nav').innerHTML = /start|lock/.test(view) ? '' : [['context', 'What they said'], ['plan', 'What to show'], ['demo', 'Demo'], ['after', 'Follow-up']].map(([k, t]) => `<button data-do="${k}" ${k === view ? 'aria-current="step"' : ''}>${t}</button>`).join('')
  main.className = view
  main.innerHTML = views[view]()
  if (moved) scrollTo(0, 0)
}
const stage = () => document.fullscreenElement ? $('#stage').innerHTML = sceneHTML(state, at, step) : show()
const ready = next => {
  const now = state.notes + state.offer + state.thing
  if (!state.notes.trim() || !state.offer.trim()) return show('context', state.notes.trim() ? 'Say what you’re selling, so the demo has a name on it.' : 'Add what they told you first. A few lines is enough.')
  if (now !== built) { plan(state); state.ticks = {}; state.gaps = []; at = step = 0; built = now }
  show(next === 'plan' || shown().length ? next : 'plan')
}
const start = (s, next) => { state = s; at = step = 0; edit = false; built = s.notes + s.offer + s.thing; show(next) }
const find = k => state.moments.find(m => m.kind === k)

const actions = {
  new: () => start(blank(), 'context'), example: () => start(load(example), 'plan'),
  context: () => show('context'), plan: () => ready('plan'), demo: () => ready('demo'), after: () => ready('after'),
  go(d) { at = Math.max(0, Math.min(shown().length + 1, +d.i)); step = 0; edit = false; stage() },
  step(d) { step = +d.i; stage() },
  edit() { edit = !edit; show() },
  tick(d) { state.ticks[d.k] = state.ticks[d.k] === d.v ? '' : d.v; stage() },
  move(d) { const on = shown(), i = on.findIndex(m => m.kind === d.k), a = state.moments.indexOf(on[i]), b = state.moments.indexOf(on[i + +d.v]); [state.moments[a], state.moments[b]] = [state.moments[b], state.moments[a]]; show() },
  cut(d) { find(d.k).in = false; at = 0; show() },
  add(d) { const m = find(d.k); const i = state.moments.findIndex(m => m.kind === 'money'); if (m) m.in = true; else state.moments.splice(i < 0 ? state.moments.length : i, 0, moment(d.k, state)); show() },
  use(d) { const [l] = state.rest.splice(d.i, 1), m = find('own'); if (m) { m.lines.push(l); m.in = true } else state.moments.unshift(moment('own', state, [l])); show() },
  async ai(d, el) {
    const s = state
    el.textContent = 'Reading your notes...'; el.disabled = true
    const message = await improve(s).then(() => 'AI went through your notes. Check that it still sounds like them.', () => 'The free AI is busy or has hit its daily limit. Your plan is unchanged.')
    if (state === s && view === 'plan') show('plan', message)
  },
  present: () => { edit = false; $('#stage').requestFullscreen?.().then(() => stage()).catch(() => show('demo', 'Full screen isn’t allowed here.')) },
  copy: () => navigator.clipboard.writeText($('#mail').value).then(() => { $('.note').textContent = ' Copied' }, () => { $('#mail').select() })
}

document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do](b.dataset, b) })
document.addEventListener('input', e => {
  const { set, m, k, t, math } = e.target.dataset, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
  if (set) state[set] = v
  else if (m) find(m)[k] = v
  else if (t) state.words[t] = e.target.textContent
  else if (math) {
    state.math[math] = /number|range/.test(e.target.type) ? +v || 0 : v
    for (const [k, x] of [['year', cash(state.math)], ['back', back(state.math)], ['share', state.math.share + '%']]) $(`#stage [data-out="${k}"]`).textContent = x
  }
})
document.addEventListener('change', async e => {
  if (e.target.dataset.boss) { state.people[e.target.dataset.boss].last = e.target.checked; return show() }
  if (e.target.type !== 'file') return
  const failed = []
  for (const f of [...e.target.files]) try { state.notes = `${state.notes}\n${await read(f)}`.trim() } catch (x) { failed.push(`${f.name} couldn’t be read. ${/^(Use|No text)/.test(x.message) ? x.message : 'Try saving it as text.'}`) }
  show('context', failed.join(' ') || 'Added to your notes.')
})
document.addEventListener('submit', async e => {
  e.preventDefault()
  e.target.querySelector('button').textContent = 'Checking...'
  const problem = await unlock(e.target.querySelector('input').value)
  show(problem ? 'lock' : 'start', problem)
})
document.addEventListener('keydown', e => {
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], m = shown()[at - 1]
  if (view !== 'demo' || !by || e.target.matches('input, select, textarea, [contenteditable]')) return
  // The arrows walk through the clicks first, then on to the next screen
  if (m && step + by >= 0 && step + by < steps(state, m)) return actions.step({ i: step + by })
  actions.go({ i: at + by })
})
document.addEventListener('fullscreenchange', () => { if (view === 'demo' && !document.fullscreenElement) show() })

show(address && !saved() ? 'lock' : 'start')
