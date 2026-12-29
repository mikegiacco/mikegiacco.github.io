import { personas, stances } from './people.js'
import { facts, useful, build } from './deck.js'
import { example } from './example.js'
import { address, improve, saved, unlock } from './ai.js'
import { read } from './read.js'
import { esc, plain, slideHTML, powerpoint } from './slides.js'

const $ = s => document.querySelector(s), main = $('main')
const group = (persona, name = personas[persona].name) => ({ name, persona, size: 1, stance: 'unsure', needs: personas[persona].needs.map(n => [...n]) })
const blank = () => ({ company: '', offer: '', shift: '', goal: '', ai: !!address, files: [], groups: [group('finance'), group('user')] })
let state = blank(), deck, built, at = 0, view = 'start', note = ''

const names = { problem: 'Problem', proof: 'Proof', money: 'Price', safety: 'Safety', terms: 'Terms', fit: 'Fit', plan: 'Plan', ease: 'Easier', support: 'Support', growth: 'Growth' }
const field = (key, label, hint) => `<label>${label}<input data-set="${key}" value="${esc(state[key])}" placeholder="${hint}"></label>`
const side = (key, title, text) => {
  const files = state.files.map((f, i) => [f, i]).filter(([f]) => f.side === key)
  return `<section class="drop" data-side="${key}"><h2>${title}</h2><p>${text}</p>
    <label class="pick"><b>Drop files here or choose them</b>PDF, Word, PowerPoint or text<input type="file" multiple accept=".pdf,.docx,.pptx,.txt,.md,.csv,.vtt,.srt"></label>
    ${files.map(([f, i]) => { const found = facts(f).map(x => [useful(x), x.text]).filter(x => x[0])
      return `<details><summary><b>${esc(f.name)}</b><span>${found.length} useful ${found.length === 1 ? 'point' : 'points'} found</span></summary>
        <ul>${found.map(([k, t]) => `<li><b>${names[k]}</b>${esc(t)}</li>`).join('') || '<li>Nothing I can use yet. Try a file with full sentences.</li>'}</ul><button data-do="drop" data-i="${i}">Remove</button></details>` }).join('')}
    <textarea aria-label="Paste text: ${title}" placeholder="Or paste text here"></textarea><button data-do="paste" data-side="${key}">Add this text</button></section>`
}

const views = {
  lock: () => `<section class="hero"><div><h1>Call Prepper</h1><p>This one’s private. Enter the password to open it.</p>
    <form id="lock"><input type="password" aria-label="Password" autocomplete="current-password" required><button class="go">Open</button></form><p class="note" role="alert">${esc(note)}</p></div></section>`,
  start: () => `<section class="hero"><div><h1>Call Prepper</h1><p>Give it your notes and product info. Tell it who’s in the room. You get a deck, what to land on each slide, and the questions to expect.</p>
    <button class="go" data-do="new">Build my deck</button><button data-do="example">See an example</button></div>
    <div class="fan" aria-hidden="true">${[3, 5, 0].map(i => slideHTML(deck.slides[i], deck)).join('')}</div></section>`,
  materials: () => `<h1>What have you got?</h1><p class="lead">${address ? 'Your files are opened in your browser. If AI is on, the text goes to a free AI service on Cloudflare to write the deck. Leave out anything confidential.' : 'Your files are read right here in your browser. They aren’t uploaded anywhere.'}</p>
    ${address ? `<label class="switch"><input type="checkbox" data-set="ai" ${state.ai ? 'checked' : ''}>Use AI to write the deck</label>` : ''}
    <div class="fields">${field('company', 'Who are you meeting?', 'Company name')}${field('offer', 'What are you selling?', 'Your product or service')}${field('shift', 'What changes for them, in one line?', 'From chasing trucks to knowing where they are')}${field('goal', 'What do you want them to agree to?', 'A trial, a second meeting, a signature')}</div>
    <div class="two">${side('them', 'About them', 'Call notes, emails, a job post, their annual report. This is where their problems come from.')}${side('us', 'About you', 'Product sheet, pricing, customer stories, a rollout plan. This is where your answers come from.')}</div>
    <p class="note" role="status">${esc(note)}</p><button class="go" data-do="room">Next: who’s in the room</button>`,
  room: () => `<h1>Who’s in the room?</h1><p class="lead">Add each group. They get their own slide and their own questions.</p>
    <div class="people">${state.groups.map((g, i) => `<section class="person ${g.stance}">
      <div class="seats" aria-hidden="true">${'<i></i>'.repeat(Math.min(g.size, 16))}</div>
      <label>Name<input data-set="groups.${i}.name" value="${esc(g.name)}"></label>
      <div class="pair"><label>Persona<select data-set="groups.${i}.persona">${Object.entries(personas).map(([k, p]) => `<option value="${k}" ${k === g.persona ? 'selected' : ''}>${p.name}</option>`).join('')}</select></label>
      <label>People<input type="number" min="1" max="999" data-set="groups.${i}.size" value="${g.size}"></label></div>
      <p>${personas[g.persona].cares}.</p>
      <fieldset><legend>Where they stand</legend>${Object.entries(stances).map(([k, [t]]) => `<label><input type="radio" name="s${i}" data-set="groups.${i}.stance" value="${k}" ${k === g.stance ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <h2>What they need to see</h2><ul>${g.needs.map(([n], j) => `<li>${esc(n)}<button data-do="unneed" data-i="${i}" data-j="${j}" aria-label="Remove ${esc(n)}">Remove</button></li>`).join('')}</ul>
      <form data-i="${i}"><input aria-label="Something else they need to see" placeholder="Add something else"><button>Add</button></form>
      ${state.groups.length > 1 ? `<button data-do="ungroup" data-i="${i}">Remove this group</button>` : ''}</section>`).join('')}
      <section class="add"><h2>Add a group</h2>${Object.entries(personas).map(([k, p]) => `<button data-do="group" data-k="${k}">${p.name}</button>`).join('')}</section></div>
    <p class="note" role="status">${esc(note)}</p><button class="go" data-do="build">Build the deck</button>`,
  wait: () => '<h1>Writing your deck</h1><p class="lead" role="status">It’s reading your files and working out what each group needs to hear. This can take a minute or two.</p>',
  deck: () => { const s = deck.slides[at]
    return `<div class="bar"><h1>${esc(deck.name)}</h1><button data-do="present">Present</button><button class="go" data-do="pptx">Download PowerPoint</button></div><p class="note" role="status">${esc(note)}</p>
    <div class="desk"><div><div id="stage">${slideHTML(s, deck, true)}</div>
      <div class="move"><button data-do="prev" ${at ? '' : 'disabled'}>Back</button><span>${at + 1} of ${deck.slides.length}. Click any words on the slide to change them.</span><button data-do="next" ${at < deck.slides.length - 1 ? '' : 'disabled'}>Next</button></div>
      <div class="strip">${deck.slides.map((x, i) => `<button data-do="slide" data-i="${i}" aria-label="Slide ${i + 1}: ${esc(plain(x.title))}" ${i === at ? 'aria-current="true"' : ''}>${slideHTML(x, deck)}</button>`).join('')}</div></div>
      <aside><h2>What to land</h2><p class="land">${esc(s.land)}</p><h2>How to say it</h2><p>${esc(s.say)}</p>
      ${s.qa.length ? '<h2>What they’ll ask</h2>' : ''}${s.qa.map(q => `<details><summary><small>${esc(q.who)}</small>${esc(q.q)}</summary><h3>How to answer</h3><p>${esc(q.a)}</p>
        <h3>Use this</h3>${q.proof ? `<p class="proof">${esc(q.proof)}<cite>${esc(q.file)}</cite></p>` : '<p>Nothing in your materials covers this. Find it before the meeting.</p>'}<h3>Avoid</h3><p>${esc(q.avoid)}</p></details>`).join('')}</aside></div>
    <section class="gaps"><h2>${deck.gaps.length ? 'What’s missing before you go in' : 'Your files have something for everyone you listed'}</h2><ul>${deck.gaps.map(g => `<li>${esc(g)}</li>`).join('')}</ul></section>` }
}

function show(next = view, message = '') {
  const moved = next !== view
  view = next; note = message
  $('nav').innerHTML = /start|lock/.test(view) ? '' : [['materials', 'Materials'], ['room', 'The room'], ['deck', 'Deck']].map(([k, t]) => `<button data-do="${k === 'deck' ? 'build' : k}" ${k === (view === 'wait' ? 'deck' : view) ? 'aria-current="step"' : ''}>${t}</button>`).join('')
  main.className = view
  main.innerHTML = views[view]()
  if (moved) scrollTo(0, 0)
}
const turn = i => { at = Math.max(0, Math.min(deck.slides.length - 1, i)); show(); $('.strip [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' }) }
const change = (obj, path, value) => { const keys = path.split('.'), last = keys.pop(); keys.reduce((o, k) => o[k], obj)[last] = value }
const add = (name, text, side) => state.files.push({ name, text, side })

async function load(files, side) {
  const failed = []
  show('materials', 'Reading your files...')
  for (const f of files) try { add(f.name, await read(f), side) } catch (e) { failed.push(`${f.name} couldn’t be read. ${/^(Use|No text)/.test(e.message) ? e.message : 'Try saving it as text.'}`) }
  show('materials', failed.join(' '))
}

const actions = {
  new() { state = blank(); show('materials') },
  example() { state = structuredClone(example); actions.build() },
  materials: () => show('materials'),
  room: () => show('room'),
  async build() {
    if (!state.files.length) return show('materials', 'Add at least one file or some text first, so there’s something to build from.')
    const now = JSON.stringify(state)
    if (now === built) return show('deck')
    let draft = build(state), message = ''
    if (state.ai && address) {
      show('wait')
      draft = await improve(draft, state).catch(() => (message = 'The free AI is busy or has hit its daily limit, so this deck was built without it.', draft))
      if (view !== 'wait') return
    }
    deck = draft; built = now; at = 0; show('deck', message)
  },
  drop(d) { state.files.splice(d.i, 1); show() },
  paste(d, el) { const t = el.previousElementSibling.value.trim(); if (t) { add('Pasted text', t, d.side); show() } },
  group(d) { state.groups.push(group(d.k)); show() },
  ungroup(d) { state.groups.splice(d.i, 1); show() },
  unneed(d) { state.groups[d.i].needs.splice(d.j, 1); show() },
  slide: d => turn(+d.i), prev: () => turn(at - 1), next: () => turn(at + 1),
  present: () => $('#stage').requestFullscreen?.().catch(() => show('deck', 'Full screen isn’t allowed here.')),
  async pptx(d, el) {
    el.textContent = 'Making it...'
    await powerpoint(deck).then(() => show(), () => show('deck', 'The download didn’t work. Check your connection and try again.'))
  }
}

document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do](b.dataset, b) })
document.addEventListener('input', e => {
  const { set, edit } = e.target.dataset
  if (edit) return change(deck.slides[at], edit, [...e.target.childNodes].map(n => n.nodeName === 'EM' && n.textContent ? `*${n.textContent}*` : n.textContent).join(''))
  if (!set) return
  change(state, set, e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? +e.target.value || 1 : e.target.value)
})
document.addEventListener('change', e => {
  const { set } = e.target.dataset
  if (e.target.type === 'file') return load([...e.target.files], e.target.closest('.drop').dataset.side)
  if (set?.endsWith('persona')) { const g = state.groups[set.split('.')[1]]; g.name = personas[g.persona].name; g.needs = personas[g.persona].needs.map(n => [...n]) }
  if (/persona|size|stance/.test(set || '')) { show(); $(`[data-set="${set}"]${e.target.type === 'radio' ? ':checked' : ''}`).focus() }
})
document.addEventListener('submit', async e => {
  e.preventDefault()
  if (e.target.id === 'lock') {
    e.target.querySelector('button').textContent = 'Checking...'
    const problem = await unlock(e.target.querySelector('input').value)
    return show(problem ? 'lock' : 'start', problem)
  }
  const v = e.target.querySelector('input').value.trim(), i = e.target.dataset.i
  if (v) { state.groups[i].needs.push([v]); show(); $(`form[data-i="${i}"] input`).focus() }
})
document.addEventListener('focusout', e => { if (e.target.dataset.edit) $('.strip [aria-current]').innerHTML = slideHTML(deck.slides[at], deck) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.activeElement.blur()
  if (view !== 'deck' || e.target.matches('input, textarea, [contenteditable]')) return
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
  if (!step) return
  if (!document.fullscreenElement) return turn(at + step)
  at = Math.max(0, Math.min(deck.slides.length - 1, at + step)); $('#stage').innerHTML = slideHTML(deck.slides[at], deck)
})
document.addEventListener('fullscreenchange', () => { if (view === 'deck' && !document.fullscreenElement) show() })
for (const type of ['dragover', 'dragleave', 'drop']) document.addEventListener(type, e => {
  const box = e.target.closest?.('.drop')
  if (e.dataTransfer?.types.includes('Files')) e.preventDefault()
  document.querySelectorAll('.drop').forEach(d => d.classList.toggle('over', type === 'dragover' && d === box))
  if (type === 'drop' && box && e.dataTransfer.files.length) load([...e.dataTransfer.files], box.dataset.side)
})

deck = build(example)
show(address && !saved() ? 'lock' : 'start')
