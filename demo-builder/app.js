import { kinds } from './kinds.js'
import { plan, moment, names, why, gaps, list } from './plan.js'
import { esc, cash, back, scenes, count, sceneHTML, claim, point } from './screens.js'
import { beats, map } from './flow.js'
import { tools, jobs, tool, known, spot, ideas } from './tools.js'
import { support, tidy } from './docs.js'
import { example } from './example.js'
import { improve } from './ai.js'
import { address, saved, unlock } from '../call-prepper/ai.js'
import { read } from '../call-prepper/read.js'

const $ = s => document.querySelector(s), main = $('main')
const blank = () => ({ company: '', offer: '', thing: '', examples: '', goal: '', notes: '', people: [], moments: [], words: {}, ticks: {}, gaps: [], rest: [], stack: [], off: [], docs: [], picks: {}, proof: {}, onstage: {} })
const load = x => { const s = { ...blank(), ...structuredClone(x), scanned: x.notes }; plan(s); return s }
const sample = load(example)
let state = blank(), built, view = 'start', part = 0, at = 0, step = 0, edit = false, note = ''
const selling = name => [tool(name).name, known(name)?.aka].some(n => n && state.offer.toLowerCase().includes(n.toLowerCase()))
const shown = () => state.moments.filter(m => m.in)

const field = (key, label, hint) => `<label>${label}<input data-set="${key}" value="${esc(state[key])}" placeholder="${hint}"></label>`
// Every quote names its document, and opens it at that exact line
const backing = (p, stage) => { if (!state.docs.length || !p) return ''
  const x = support(state, p), hidden = state.picks[p.key] < 0
  return `<div class="backing">${x ? `<p>“${esc(x.text)}”</p><p class="dim">From ${esc(x.doc)}</p><p><button data-do="source" data-k="${esc(p.key)}">See it in the document</button>${stage ? `<button data-do="onstage" data-k="${esc(p.key)}" aria-pressed="${!!state.onstage[p.key]}">${state.onstage[p.key] ? 'On screen' : 'Show it on screen'}</button>` : ''}${x.total > 1 ? `<button data-do="swap" data-k="${esc(p.key)}">Try another line</button>` : ''}<button data-do="noproof" data-k="${esc(p.key)}">Don’t use one</button></p>`
    : hidden ? `<p><button data-do="swap" data-k="${esc(p.key)}">Find a line that backs this up</button></p>` : '<p class="dim">Nothing in your documents backs this up. Don’t promise it until you can.</p>'}</div>` }
const card = (m, i, n) => `<article class="moment"><div class="n">${i + 1}</div><div><p class="kind">${kinds[m.kind].name}</p>
    ${m.lines.map(l => `<blockquote>${esc(l.text)}${l.who ? `<cite>${esc(l.who)}</cite>` : ''}</blockquote>`).join('')}
    <label>They’ll say yes when they see<textarea data-m="${m.kind}" data-k="see">${esc(m.see)}</textarea></label><p class="why">${esc(why(state, m))}</p>${state.docs.length ? '<h3>Back it up with</h3>' : ''}${backing(claim(m))}</div>
  <div class="tools"><button data-do="move" data-k="${m.kind}" data-v="-1" ${i ? '' : 'disabled'}>Move up</button><button data-do="move" data-k="${m.kind}" data-v="1" ${i < n - 1 ? '' : 'disabled'}>Move down</button><button data-do="cut" data-k="${m.kind}">Leave it out</button>
    ${kinds[m.kind].real ? '' : `<label class="check"><input type="checkbox" data-m="${m.kind}" data-k="real" ${m.real ? 'checked' : ''}>I’ll show the real thing here</label>`}</div></article>`

const parts = [
  ['The client', 'Who are you building this for?', 'Start with who they are and what you want them to say yes to.', ['company', 'offer', 'thing', 'examples', 'goal']],
  ['What they said', 'What did they tell you?', 'Paste your notes, an email or a call transcript. Start a line with a name, like “Dana (Operations): ...”, and it keeps track of who said what.', ['notes']],
  ['Their tech stack', 'What do they use today?', 'Add their tools and what you’d bring in. The demo follows one problem through all of it. No tech involved? Skip this.', ['stack']],
  ['Your documents', 'What backs you up?', 'Add what you’d want behind you in the room: a case study, product sheet, security doc, pricing or rollout plan. Each point in the demo gets matched to the line that backs it up. You can skip this too.', ['docs']]
]
const steps = [
  () => `${field('company', 'Who’s it for?', 'Company name')}${field('offer', 'What are you selling?', 'Your product or service')}${field('thing', 'What do they deal with every day?', 'Orders, patients, shipments, invoices')}
      <label>A few real examples, one per line<textarea data-set="examples" placeholder="These fill the demo, so it looks like their day">${esc(state.examples)}</textarea></label>${field('goal', 'What should they say yes to?', 'A two-week trial')}`,
  () => `<label>What they said<textarea id="notes" data-set="notes" placeholder="Dana (Operations): We only find out when it’s too late.&#10;Tom (Finance): It costs us about $4,000 a month.">${esc(state.notes)}</textarea></label>
      <label class="file">Add a file: PDF, Word, PowerPoint or text<input type="file" multiple accept=".pdf,.docx,.pptx,.txt,.md,.csv,.vtt,.srt"></label>`,
  () => `<div class="kit">${state.stack.map((x, i) => `<div class="tool ${x.add ? 'add' : ''}"><div><b>${esc(x.name)}</b><button data-do="untool" data-i="${i}" aria-label="Remove ${esc(x.name)}">Remove</button></div>
        <fieldset aria-label="${esc(x.name)}">${[[false, 'They have it'], [true, 'I’d add it']].map(([v, n]) => `<label><input type="radio" name="tool${i}" data-tool="${i}" data-k="add" value="${v}" ${v === x.add ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
        <label>System type<select data-tool="${i}" data-k="job">${Object.keys(jobs).map(k => `<option ${k === x.job ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
        <label>Data for this demo, most important first<input data-tool="${i}" data-k="knows" value="${esc(x.knows)}" placeholder="${jobs[x.job][1] || 'orders, contracts, work orders'}"></label></div>`).join('')}</div>
      <form id="tool"><input list="tools" aria-label="Add a tool" placeholder="Add any tool by name" autocomplete="off"><button>Add</button></form><datalist id="tools">${tools.map(x => `<option value="${x.name}">`).join('')}</datalist>
      <p class="ideas">${ideas(state.stack).map(n => `<button data-do="tool" data-k="${n}">${n}</button>`).join('')}</p>
      ${state.stack.length ? `<h2>How it connects</h2><div inert>${map(state, beats(state).length - 1, false, esc)}</div>` : ''}`,
  () => `${state.docs.map((d, i) => `<p class="doc"><b>${esc(d.name)}</b><span class="dim">${d.text.split(/\s+/).length.toLocaleString('en-US')} words</span><button data-do="undoc" data-i="${i}" aria-label="Remove ${esc(d.name)}">Remove</button></p>`).join('')}
      <label class="file">Add documents: PDF, Word, PowerPoint or text<input type="file" id="docs" multiple accept=".pdf,.docx,.pptx,.txt,.md"></label>
      <p class="dim">Your files are opened in your browser. ${address ? 'If you click “Improve with AI”, your notes, tech stack and the most useful lines from these documents go to a free AI service on Cloudflare, so leave out anything confidential.' : 'Nothing is uploaded.'}</p>`
]

const views = {
  lock: () => `<section class="hero"><div><h1>Demo Builder</h1><p>This one’s private. Enter the password to open it.</p>
    <form id="lock"><input type="password" aria-label="Password" autocomplete="current-password" required><button class="go">Open</button></form><p class="note" role="alert">${esc(note)}</p></div></section>`,
  start: () => `<section class="hero"><div><h1>Demo Builder</h1><p>Discovery told you what’s wrong. Now show them the fix, working across the tools they already use and the ones you’d add.</p>
    <button class="go" data-do="new">Build my demo</button><button data-do="example">See an example</button></div>
    <div class="fan" aria-hidden="true" inert>${[[3, 0], [1, 2], [2, 3]].map(([i, n]) => sceneHTML(sample, i, n)).join('')}</div></section>`,
  context: () => { const [name, title, lead, keys] = parts[part], filled = keys.every(k => JSON.stringify(state[k]) === JSON.stringify(example[k])), mine = !part && keys.some(k => state[k]) || part && state.company !== example.company
    return `<div class="path">${parts.map(([n], i) => `<button data-do="part" data-i="${i}" ${i === part ? 'aria-current="step"' : ''}>${i + 1}. ${n}</button>`).join('')}</div>
    <h1>${title}</h1><p class="lead">${lead}</p>${filled || mine ? '' : '<p class="ideas"><button data-do="fill">Fill this step with the example</button></p>'}<p class="note" role="status">${esc(note)}</p>
    <section class="drop ${part ? 'stack' : 'side'}">${steps[part]()}</section>
    <div class="move">${part ? `<button data-do="part" data-i="${part - 1}">Back</button>` : '<span></span>'}<button class="go" data-do="${part < 3 ? 'part' : 'make'}" data-i="${part + 1}">${part < 3 ? `Next: ${parts[part + 1][0].toLowerCase()}` : 'Generate my demo'}</button></div>` },
  made: () => { const on = shown(), said = on.reduce((n, m) => n + m.lines.length, 0), solved = scenes(state).find(x => x.id === 'fixed'), all = solved ? beats(state) : [], backed = on.filter(m => support(state, claim(m))).length, many = (n, x) => `${n} ${n === 1 ? x : x + 's'}`
    return `<h1>Your demo is ready</h1><p class="lead">Here’s how it came together. Change anything and it updates.</p><ol class="log">${[
      [`Found ${many(on.length, 'thing')} to show`, `They come from ${many(said, 'line')} in your notes${state.people.length ? ` and ${state.people.length === 1 ? 'one person' : `${state.people.length} people`}` : ''}: ${esc(list(on.map(m => kinds[m.kind].name.toLowerCase())))}.`, 'plan', 'See why'],
      state.stack.length ? [`Followed one problem through ${many(state.stack.length, 'tool')}`, `It’s ${many(all.length, 'step')}, from ${esc(all[0].at[0]?.name || '')} to what changed.`, 'flow', 'See the steps'] : ['No tech stack added', 'Add their tools and the demo shows the problem moving through each one.', 'part', 'Add their tools', 2],
      state.docs.length ? [`Backed up ${backed} of ${many(on.length, 'point')}`, 'Each one links to the exact line in your documents.', 'plan', 'Check the lines'] : ['No documents added', 'Add a case study or product sheet to back up what you show.', 'part', 'Add documents', 3],
      gaps(state).length ? [`Spotted ${many(gaps(state).length, 'thing')} you don’t know yet`, esc(gaps(state)[0][0]), 'plan', 'See what to ask'] : ['Nothing big is missing', 'You know enough to run this demo.', 'plan', 'See the plan']
    ].map(([t, p, go, label, i]) => `<li><h2>${t}</h2><p>${p}</p><button data-do="${go}" data-i="${i}">${label}</button></li>`).join('')}</ol><button class="go" data-do="demo">Open the demo</button>` },
  plan: () => { const on = shown(), out = state.moments.filter(m => !m.in), rest = Object.keys(kinds).filter(k => !state.moments.some(m => m.kind === k)), missing = [...gaps(state), ...state.gaps].slice(0, 6)
    return `<div class="bar"><h1>What they need to see</h1>${address ? `<button data-do="ai">Improve with AI</button>` : ''}<button class="go" data-do="demo" ${on.length ? '' : 'disabled'}>Open the demo</button></div>
    <p class="lead">${on.length ? `${on.length === 1 ? 'One thing' : `${on.length} things`} to show${state.company.trim() ? ` ${esc(state.company)}` : ''}, in this order.` : 'I couldn’t find a clear need in those notes. Add more of what they said, or pick from the list below.'}</p><p class="note" role="status">${esc(note)}</p>
    ${state.people.length ? `<fieldset class="boss"><legend>Who has the final say?</legend>${state.people.map((p, i) => `<label><input type="checkbox" data-boss="${i}" ${p.last ? 'checked' : ''}><span>${esc(p.name)}${p.role ? `, ${esc(p.role)}` : ''}</span></label>`).join('')}</fieldset>` : ''}
    ${on.map((m, i) => card(m, i, on.length)).join('')}
    <div class="two"><section class="drop"><h2>Leave these out</h2>${out.map(m => `<p class="leave"><b>${kinds[m.kind].name}</b>${esc(why(state, m))}<button data-do="add" data-k="${m.kind}">Put it in</button></p>`).join('')}
      ${rest.length ? `<p class="leave">They didn’t bring these up, so don’t either.</p>${rest.map(k => `<button data-do="add" data-k="${k}">${kinds[k].name}</button>`).join('')}` : ''}
      ${state.rest.length ? `<details><summary>What I didn’t use (${state.rest.length})</summary>${state.rest.map((l, i) => `<p class="leave">${esc(l.text)}<button data-do="use" data-i="${i}">Show them something for this</button></p>`).join('')}</details>` : ''}</section>
    <section class="gaps"><h2>${missing.length ? 'Find out before the demo' : 'You know enough to run this demo'}</h2><ul>${missing.map(([g, q]) => `<li>${esc(g)}<b>Ask: “${esc(q)}”</b></li>`).join('')}</ul></section></div>` },
  demo: () => { const all = scenes(state), { id, m } = all[at], k = m && kinds[m.kind], last = all.length - 1, b = /today|fixed/.test(id) && beats(state, id === 'today')[step], facts = b ? b.at.map(x => [x, known(x.name)]) : []
    const cue = (t, x) => x ? `<h2>${t}</h2>${x}` : '', proof = () => cue('Back it up', backing(point(state, at, step), true))
    return `<div class="bar"><h1>${esc(state.company.trim() || 'Your demo')}</h1><button data-do="edit" aria-pressed="${edit}" ${b || m && !m.real ? '' : 'disabled'}>${edit ? 'Done editing' : 'Change the words'}</button><button class="go" data-do="present">Present</button></div><p class="note" role="status">${esc(note)}</p>
    <div class="desk"><div><div id="stage">${sceneHTML(state, at, step, edit)}</div>
      <div class="move"><button data-do="go" data-i="${at - 1}" ${at ? '' : 'disabled'}>Back</button><span>${at + 1} of ${last + 1}</span><button data-do="go" data-i="${at + 1}" ${at < last ? '' : 'disabled'}>Next</button></div>
      <div class="path">${all.map(({ name: t }, i) => `<button data-do="go" data-i="${i}" ${i === at ? 'aria-current="true"' : ''}>${t}</button>`).join('')}</div></div>
      <aside><p class="dim">Only you see this side. Present hides it.</p>${m ? cue('Say this first', `<p class="land">${esc(m.say)}</p>`) + cue('Then do this', `<ol>${(m.real ? ['Show the real thing', 'Say nothing until it’s done'] : k.click || []).map(c => `<li>${c}</li>`).join('')}</ol>`) + proof() + cue('Ask, then wait', `<p class="land">${esc(m.ask)}</p>`) + cue('Skip', `<p>${k.skip}</p>`)
        : b ? cue('Say this', `<p class="land">${esc(id === 'today' ? step ? b.now : 'Let’s follow one through, the way it works today.' : b.say)}</p>`) + (id === 'fixed' ? proof() + cue('Show what each new piece is worth', '<p>Click anything marked New on the map to take it away. Click again to put it back.</p>')
            + (b.at.length ? cue('What it really does', facts.map(([x, f]) => `<p class="fact"><b>${esc(x.name)}</b> ${f?.fact ? `${f.fact} <a href="${f.url}" target="_blank" rel="noopener">Source</a>` : 'I haven’t checked this one. Confirm this step with someone who knows it.'}</p>`).join('')) : '') + (b.back ? cue('Check first', '<p>Writing back needs permission in that system. Ask IT before you promise it.</p>') : '')
            : cue('Ask, then wait', step ? '' : '<p class="land">Is this how it goes, or did I miss a step?</p>'))
        : at ? cue('Say this first', '<p class="land">You gave me this list. Let’s go through it together.</p>') + cue('Then do this', '<ol><li>Read each line and let them answer</li><li>Click what they say, even if it’s “not yet”</li><li>Ask for the next step</li></ol>') + '<button class="go" data-do="after">Write the follow-up</button>'
        : cue('Say this first', '<p class="land">These are the things you told me you’d need to see. What did I miss?</p>') + cue('Then do this', '<ol><li>Let them add to it or change the order</li><li>Skip your company history</li></ol>')}</aside></div>` },
  after: () => { const on = shown(), yes = on.filter(m => state.ticks[m.kind] === 'yes'), no = on.filter(m => state.ticks[m.kind] !== 'yes')
    return `<h1>${on.length && !no.length ? 'They’ve seen all of it' : `${yes.length} of ${on.length} settled`}</h1><p class="lead">${no.length ? 'Here’s what’s between you and a yes, and an email that says so.' : 'Send this while it’s fresh, and ask for the next step.'}</p>
    <div class="two"><section class="gaps"><h2>${no.length ? 'Still open' : 'Nothing left open'}</h2><ul>${no.map(m => `<li>${esc(m.see)}<b>Ask${names(m).length ? ` ${esc(list(names(m)))}` : ''}: “What would you need to see to settle this?”</b></li>`).join('')}</ul></section>
      <section class="drop"><h2>Follow-up email</h2><textarea id="mail" aria-label="Follow-up email">${esc(mail(yes, no))}</textarea>${attach().length ? `<p class="dim">Remember to attach ${esc(list(attach()))}.</p>` : ''}<button class="go" data-do="copy">Copy it</button><span class="note" role="status"> ${esc(note)}</span></section></div>` }
}
const attach = () => [...new Set(shown().map(m => support(state, claim(m))?.doc).filter(Boolean))]
const mail = (yes, no) => { const line = m => `- ${m.see}`
  return ['Hi everyone,', 'Thanks for your time today.', yes.length && `You said you’ve now seen:\n${yes.map(line).join('\n')}`, no.length && `Still open:\n${no.map(line).join('\n')}\nWhat would you need to see to settle ${no.length > 1 ? 'these' : 'this'}?`,
    shown().some(m => m.kind === 'money') && state.ticks.money === 'yes' && `Using the numbers we went through, this costs you about ${cash(state.math)} a year. If ${state.math.share}% of it went away, that’s about ${back(state.math)}.`,
    attach().length && `I’ve attached the documents behind what we covered: ${list(attach())}.`,
    state.goal.trim() && `The next step we talked about: ${state.goal.trim()}. Does ${no.length ? 'that still make sense once the open points are settled' : 'next week work to get it started'}?`, 'Thanks,\n[Your name]'].filter(Boolean).join('\n\n') }

function show(next = view, message = '') {
  const moved = next !== view
  view = next; note = message
  $('nav').innerHTML = /start|lock/.test(view) ? '' : [['context', 'Build it'], ['plan', 'What to show'], ['demo', 'Demo'], ['after', 'Follow-up']].map(([k, t]) => `<button data-do="${k}" ${k === view ? 'aria-current="step"' : ''}>${t}</button>`).join('')
  main.className = view
  main.innerHTML = views[view]()
  if (moved) scrollTo(0, 0)
}
const follow = () => { const box = $('#stage .map'), n = box?.querySelector('.at'); if (n) box.scrollLeft += n.getBoundingClientRect().left - box.getBoundingClientRect().left - box.clientWidth / 2 + 60 }
const stage = () => { document.fullscreenElement ? $('#stage').innerHTML = sceneHTML(state, at, step) : show(); follow() }
// Picks up any tool named in the notes, once for each change to them
const scan = () => { const found = state.notes === state.scanned ? [] : spot(state.notes, state.stack); state.scanned = state.notes; state.stack.push(...found); return found.length ? `Added ${list(found.map(x => x.name))} from your notes.` : '' }
const ready = next => {
  const now = state.notes + state.offer + state.thing
  if (!state.offer.trim()) { part = 0; return show('context', 'Say what you’re selling, so the demo has a name on it.') }
  if (!state.notes.trim()) { part = 1; return show('context', 'Add what they told you first. A few lines is enough.') }
  scan()
  if (now !== built) { plan(state); state.ticks = {}; state.gaps = []; at = step = 0; built = now }
  show(next === 'plan' || shown().length ? next : 'plan')
}
const start = (s, next) => { state = s; at = step = 0; edit = false; built = s.notes + s.offer + s.thing; show(next) }
const find = k => state.moments.find(m => m.kind === k)

const actions = {
  new: () => { part = 0; start(blank(), 'context') }, example: () => start(load(example), 'plan'),
  context: () => show('context'), plan: () => ready('plan'), demo: () => ready('demo'), after: () => ready('after'),
  part(d) { part = +d.i; show('context', scan()); scrollTo(0, 0) },
  fill() { for (const k of parts[part][3]) state[k] = structuredClone(example[k]); if (part === 2) state.words = { ...example.words }; state.picks = {}; at = step = 0; show() },
  make: () => ready('made'), flow() { at = scenes(state).findIndex(x => x.id === 'fixed'); step = 0; show('demo') },
  go(d) { at = Math.max(0, Math.min(scenes(state).length - 1, +d.i)); step = 0; edit = false; stage() },
  step(d) { step = +d.i; stage() },
  off(d) { state.off = state.off.includes(d.k) ? state.off.filter(n => n !== d.k) : [...state.off, d.k]; stage() },
  tool(d) { if (d.k.trim() && !state.stack.some(x => x.name === tool(d.k).name)) state.stack.push(tool(d.k, selling(d.k) || state.stack.length > 0 && /data|ai|link|reach|report/.test(tool(d.k).type))); at = step = 0; show() },
  untool(d) { state.off = []; state.stack.splice(d.i, 1); at = step = 0; show() },
  undoc(d) { state.docs.splice(d.i, 1); state.picks = {}; state.proof = {}; state.onstage = {}; show() },
  swap(d) { state.picks[d.k] = (state.picks[d.k] ?? 0) + 1; show() },
  noproof(d) { state.picks[d.k] = -1; show() },
  onstage(d) { state.onstage[d.k] = !state.onstage[d.k]; show() },
  source(d) {
    const x = support(state, view === 'demo' ? point(state, at, step) : claim(find(d.k))), { text } = state.docs.find(f => f.name === x.doc), box = document.createElement('dialog')
    box.innerHTML = `<form method="dialog"><h2>${esc(x.doc)}</h2><button>Close</button></form><div>${esc(text.slice(0, x.at))}<mark>${esc(text.slice(x.at, x.end))}</mark>${esc(text.slice(x.end))}</div>`
    box.onclose = () => box.remove()
    document.body.append(box); box.showModal(); box.querySelector('mark').scrollIntoView({ block: 'center' })
  },
  edit() { edit = !edit; show() },
  tick(d) { state.ticks[d.k] = state.ticks[d.k] === d.v ? '' : d.v; stage() },
  move(d) { const on = shown(), i = on.findIndex(m => m.kind === d.k), a = state.moments.indexOf(on[i]), b = state.moments.indexOf(on[i + +d.v]); [state.moments[a], state.moments[b]] = [state.moments[b], state.moments[a]]; show() },
  cut(d) { find(d.k).in = false; at = step = 0; show() },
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
  const { set, m, k, t, math, tool: n } = e.target.dataset, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
  if (set) state[set] = v
  else if (n) {
    const x = state.stack[n]
    if (k === 'job') Object.assign(x, { type: jobs[v][0], knows: x.knows && x.knows !== jobs[x.job][1] ? x.knows : jobs[v][1] })
    x[k] = k === 'add' ? v === 'true' : v; state.off = []; at = step = 0 }
  else if (m) { find(m)[k] = v; at = step = 0 }
  else if (t) state.words[t] = e.target.textContent
  else if (math) {
    state.math[math] = /number|range/.test(e.target.type) ? +v || 0 : v
    for (const [k, x] of [['year', cash(state.math)], ['back', back(state.math)], ['share', state.math.share + '%']]) $(`#stage [data-out="${k}"]`).textContent = x
  }
})
document.addEventListener('change', async e => {
  if (e.target.dataset.tool && e.target.dataset.k !== 'knows') return show()
  if (e.target.dataset.boss) { state.people[e.target.dataset.boss].last = e.target.checked; return show() }
  if (e.target.type !== 'file') return
  const failed = []
  const docs = e.target.id === 'docs'
  for (const f of [...e.target.files]) try { if (docs) { const text = tidy(await read(f)); state.docs = [...state.docs.filter(d => d.name !== f.name), { name: f.name, text }]; state.picks = {}; state.proof = {}; state.onstage = {}; continue } state.notes = `${state.notes}\n${await read(f)}`.trim() } catch (x) { failed.push(`${f.name} couldn’t be read. ${/^(Use|No text)/.test(x.message) ? x.message : 'Try saving it as text.'}`) }
  show('context', failed.join(' ') || (docs ? 'Documents added.' : 'Added to your notes.'))
})
document.addEventListener('submit', async e => {
  if (e.target.method === 'dialog') return
  e.preventDefault()
  if (e.target.id === 'tool') { actions.tool({ k: e.target.querySelector('input').value }); return $('#tool input').focus() }
  e.target.querySelector('button').textContent = 'Checking...'
  const problem = await unlock(e.target.querySelector('input').value)
  show(problem ? 'lock' : 'start', problem)
})
document.addEventListener('keydown', e => {
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], all = scenes(state)
  if (view === 'demo' && /Enter| /.test(e.key) && e.target.matches('.node')) { e.preventDefault(); return actions.off(e.target.dataset) }
  if (view !== 'demo' || $('dialog') || !by || e.target.matches('input, select, textarea, [contenteditable]')) return
  // The arrows walk through the clicks first, then on to the next screen
  if (step + by >= 0 && step + by < count(state, all[at])) return actions.step({ i: step + by })
  actions.go({ i: at + by })
})
document.addEventListener('fullscreenchange', () => { if (view === 'demo' && !document.fullscreenElement) show() })

show(address && !saved() ? 'lock' : 'start')
