import { words, names, list, yearly } from './plan.js'
import { beats, answered, map, screen, missing } from './flow.js'
import { support } from './docs.js'
import { kinds } from './kinds.js'
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const cap = s => s[0].toUpperCase() + s.slice(1)
export const cash = m => m.sign + Math.round(yearly(m)).toLocaleString('en-US')
export const back = m => m.sign + Math.round(yearly(m) * m.share / 100).toLocaleString('en-US')

export const steps = (s, m) => ({ catch: 3, find: 2, auto: 2, report: 2, connect: 2, approve: 2, safe: 3, start: 4 })[!m.real && m.kind] || 1

const screens = {
  catch: ({ t, btn, rows, step, T, o }) => {
    const row = (r, i) => { const bad = i === 2, text = `<b>${t('row.' + i, r)}</b><em class="${bad && step < 2 ? 'bad' : ''}">${bad ? step < 2 ? 'Needs attention' : 'Sorted' : 'On track'}</em>`
      return bad && !step ? btn('row hot', text) : `<div class="row ${bad ? 'on' : ''}">${text}</div>` }
    return `<h3>${T}</h3><p>${step < 2 ? '1 needs attention' : 'Everything’s on track'}</p><div class="cols"><div>${rows.map(row).join('')}</div>
      <div class="box ${step ? '' : 'off'}">${step ? `<h4>${step < 2 ? 'Flagged early' : 'Sorted'}</h4><p>${t('row.2', rows[2])}</p><dl><dt>What we noticed</dt><dd>${t('catch.note', `This ${o} has gone quiet`)}</dd><dt>${step < 2 ? 'What we’d do' : 'What happened'}</dt><dd>${t('catch.fix', 'The right person gets told now')}</dd></dl>${step < 2 ? btn('do hot', 'Sort it out') : ''}` : ''}</div></div>` },
  find: ({ t, btn, rows, step, o }) => `<h3>Find any ${o}</h3>${step ? `<div class="search">${t('row.1', rows[1])}</div>` : btn('search hot', t('row.1', rows[1]))}
    ${step ? `<div class="box"><h4>${t('row.1', rows[1])}</h4><p><em>${t('find.now', 'Waiting on a reply')}</em></p><ol class="time">${['Created', 'Details checked', 'Sent to the right person', 'Waiting on a reply'].map((x, i) => `<li><b>${t('find.' + i, x)}</b><span>${t('find.at' + i, ['Monday, 9:04', 'Monday, 9:10', 'Tuesday, 2:30', 'Today, 8:15'][i])}</span></li>`).join('')}</ol></div>` : ''}`,
  auto: ({ t, btn, step, o }) => `<h3>What someone does by hand today</h3><ol class="jobs ${step ? 'run' : ''}">${[`Open each ${o}`, 'Check the details', 'Contact the right person', 'Write down the answer', 'Update the list'].map((x, i) => `<li style="--i:${i}"><i></i>${t('auto.' + i, x)}</li>`).join('')}</ol>${step ? `<p class="done">${t('auto.done', 'All done. Nobody had to touch it.')}</p>` : btn('do hot', 'Run it')}`,
  report: ({ t, btn, rows, step, T }) => `<h3>${t('report.title', `${T} each week`)}</h3><div class="bars">${[58, 64, 60, 71, 66, 62, 45, 38].map((n, i) => `<div class="${step && i > 5 ? 'on' : ''}"><i style="height:${n * .15}em"></i><span>${i === 7 ? 'Now' : `Wk ${i + 1}`}</span></div>`).join('')}</div>
    ${step ? `<div class="box"><h4>${t('report.head', 'Down two weeks in a row')}</h4><p>${t('report.why', `The biggest change came from “${rows[0]}”.`)}</p></div>` : btn('do hot', 'What changed?')}`,
  connect: ({ t, btn, rows, step, u, system }) => `<div class="pair2">${[t('connect.sys', system.replace(/^the /, 'Your ')), esc(u)].map((name, i) => `<div class="box"><h4>${name}</h4><p>${t('row.0', rows[0])}</p><em class="${step ? '' : 'bad'}">${step ? 'Confirmed' : 'Waiting'}</em>${i || step ? i && step ? '<p class="done">Updated by itself</p>' : '' : btn('do hot', 'Mark as confirmed')}</div>`).join(`<i class="wire ${step ? 'on' : ''}"></i>`)}</div>`,
  safe: ({ t, btn, rows, step, roles }) => {
    const fields = [['Name', rows[0]], ['Status', 'Confirmed'], ['Private notes', 'Only for the people who need them'], ['Billing', 'Paid in full']], open = [4, 2, 0][step]
    return `<h3>Who’s looking?</h3><div class="tabs">${roles.map((r, i) => btn(`${i === step ? 'on' : ''} ${i === step + 1 ? 'hot' : ''}`, t('safe.' + i, r), i)).join('')}</div>
      <div class="cols"><div class="box">${open ? `<dl>${fields.map(([k, v], i) => `<dt>${k}</dt><dd class="${i < open ? '' : 'hide'}">${i < open ? t('safe.f' + i, v) : 'Hidden'}</dd>`).join('')}</dl>` : '<h4>No access</h4><p>This person can’t open this. The attempt was written down.</p>'}</div>
      <div><h4>Who opened it</h4>${roles.slice(0, step + 1).map((r, i) => `<div class="row"><b>${t('safe.' + i, r)}</b><em class="${i > 1 ? 'bad' : ''}">${['Opened', 'Saw part of it', 'Refused'][i]}</em></div>`).reverse().join('')}</div></div>` },
  approve: ({ t, btn, rows, step, roles }) => `<h3>${t('row.0', rows[0])}</h3><p><em class="${step ? '' : 'bad'}">${step ? 'Approved' : 'Waiting for one yes'}</em></p><div class="cols"><div>${[roles[0], roles[1]].map((r, i) => `<div class="row"><b>${t('safe.' + i, r)}</b><em class="${i && !step ? 'bad' : ''}">${i && !step ? 'Waiting' : 'Approved'}</em></div>`).join('')}${step ? '' : btn('do hot', 'Approve')}</div>
    <div class="box ${step ? '' : 'off'}">${step ? `<h4>The record</h4><dl><dt>Asked for</dt><dd>Today, 9:02</dd><dt>First yes</dt><dd>${t('safe.0', roles[0])}, 9:10</dd><dt>Second yes</dt><dd>${t('safe.1', roles[1])}, 9:14</dd></dl>` : ''}</div></div>`,
  start: ({ t, btn, step, T }) => `<h3>${t('start.title', 'The first 30 days')}</h3><div class="tabs weeks">${[0, 1, 2, 3].map(i => btn(`${i === step ? 'on' : i < step ? 'past' : ''} ${i === step + 1 ? 'hot' : ''}`, `Week ${i + 1}`, i)).join('')}</div>
    <div class="box big"><h4>${t(`start.${step}.a`, ['Set up with one team', `Use it on real ${T.toLowerCase()}`, 'Fix what gets in the way', 'Decide together'][step])}</h4><p>${t(`start.${step}.b`, ['One short session. Everyone else carries on as normal.', 'Someone from our side is there every day.', 'The team tells us what’s annoying. We change it that week.', 'Did it do what you asked for? If not, you stop here.'][step])}</p></div>`,
  money: ({ t, math: m }) => `<h3>What it costs you today</h3><div class="sum"><label>How many<input type="number" min="0" data-math="count" value="${m.count}"></label><label>What<input data-math="what" value="${esc(m.what)}"></label><label>Every<select data-math="every">${['day', 'week', 'month', 'year'].map(x => `<option ${x === m.every ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label>Cost of each (${esc(m.sign)})<input type="number" min="0" data-math="each" value="${m.each}"></label></div>
    <p class="total"><strong data-out="year">${cash(m)}</strong> a year</p><label class="slide2">${t('money.q', 'How much of this could go away?')} <b data-out="share">${m.share}%</b><input type="range" min="0" max="100" step="5" data-math="share" value="${m.share}"></label>
    <p class="total win"><strong data-out="back">${back(m)}</strong> back in your year</p>`
}

const quote = l => `“${esc(l.reduce((a, b) => (b.text.length < 150 && b.text.length > a.text.length) || a.text.length > 150 ? b : a).text)}”`
// With a tech stack, one walk-through answers most of the list and only the rest gets its own screen
export const scenes = s => [{ id: 'open', name: 'Open' }, ...(s.stack.length ? [{ id: 'today', name: 'Today' }, { id: 'fixed', name: 'Solved' }] : []),
  ...s.moments.filter(m => m.in && (m.real || answered(s, m.kind) < 0)).map(m => ({ id: m.kind, name: kinds[m.kind].name, m })), { id: 'end', name: 'Get the yes' }]
export const count = (s, x) => /today|fixed/.test(x.id) ? beats(s, x.id === 'today').length : x.m ? steps(s, x.m) : 1
const wrap = (top, body, cls = '') => `<div class="stage ${cls}"><div class="inner">${top}${body}</div></div>`

// What the current screen claims, so a document can back it up
export const claim = m => ({ key: m.kind, kind: m.kind, text: [m.see, ...m.lines.map(l => l.text)].join(' ') })
const beatKinds = { pass: 'connect', join: 'find', hub: 'catch', think: 'auto', draft: 'auto', back: 'connect', report: 'report', sum: 'money' }
export function point(s, at, step) {
  const { id, m } = scenes(s)[at]
  if (m) return claim(m)
  if (id !== 'fixed') return
  const b = beats(s)[step], met = s.moments.find(x => x.in && !x.real && answered(s, x.kind) === step)
  if (missing(s, b)) return
  return met ? claim(met) : beatKinds[b.kind] && { key: 'flow.' + b.kind, kind: beatKinds[b.kind], text: b.title, tools: b.at.map(x => x.name) }
}
const cited = (s, at, step) => { const p = point(s, at, step), x = p && s.onstage[p.key] && support(s, p); return x ? `<p class="cited">“${esc(x.text)}” <b>${esc(x.doc)}</b></p>` : '' }

export function sceneHTML(s, at, step = 0, edit = false) {
  const shown = s.moments.filter(m => m.in), { id, m } = scenes(s)[at]
  if (/open|end/.test(id)) {
    const end = id === 'end', yes = shown.filter(x => s.ticks[x.kind] === 'yes').length, open = shown.filter(x => s.ticks[x.kind] === 'no')
    return wrap('', `<h3>${end ? 'Did you see what you came for?' : 'What you asked to see'}</h3><ol class="asks">${shown.map(x => `<li class="${end ? s.ticks[x.kind] || '' : ''}"><div><b>${esc(x.see)}</b><span>${esc(names(x).length ? `For ${list(names(x))}` : '')}</span></div>${end ? `<p><button data-do="tick" data-k="${x.kind}" data-v="yes" aria-pressed="${s.ticks[x.kind] === 'yes'}">Seen it</button><button data-do="tick" data-k="${x.kind}" data-v="no" aria-pressed="${s.ticks[x.kind] === 'no'}">Not yet</button></p>` : ''}</li>`).join('')}</ol>
      ${end ? `<p class="next">${shown.length && yes === shown.length ? `That’s everything you asked for. ${s.goal.trim() ? `Next: ${esc(s.goal)}.` : 'What happens next?'}` : open.length ? `${open.length > 1 ? `${open.length} things` : 'One thing'} left to sort out. What would settle ${open.length > 1 ? 'them' : 'it'}?` : ''}</p>` : ''}`, 'recap')
  }
  const w = words(s), t = (k, d) => `<span ${edit ? `data-t="${k}" contenteditable="true"` : ''}>${esc(s.words[k] ?? d)}</span>`
  const btn = (cls, text, to = step + 1) => edit ? `<span class="b ${cls}">${text}</span>` : `<button class="b ${cls}" data-do="step" data-i="${to}">${text}</button>`
  const given = s.examples.split(/\n/).map(x => x.trim()).filter(Boolean), rows = [0, 1, 2, 3, 4].map(i => given[i] || `${cap(w.o)} ${2041 + i * 7}`)
  const roles = [...new Set(s.people.map(p => p.role || p.name))].slice(0, 2); while (roles.length < 2) roles.push(['Manager', 'Team member'][roles.length]); roles.push('Someone outside')
  if (!m) {
    const today = id === 'today', all = beats(s, today), b = all[step], lost = !today && missing(s, b), met = today || lost ? [] : shown.filter(x => !x.real && answered(s, x.kind) === step)
    const voice = (today ? shown.filter(x => ['catch', 'auto', 'find'].includes(x.kind)) : met).filter(x => x.lines.some(l => l.who))[0]
    return wrap(`<p class="heard">${voice ? `${quote(voice.lines.filter(l => l.who))} <b>${esc(list(names(voice)))}</b>` : esc(today ? 'What happens today' : `The same ${w.o}, solved`)}</p>`,
      `${map(s, step, today, esc)}<div class="beat ${/clues|pass|sum/.test(b.kind) ? 'wide' : ''}"><div><p>${today ? 'Today' : 'With the new setup'}, step ${step + 1} of ${all.length}</p><h3>${lost ? `Without ${esc(lost.name)}` : t(`flow.${id}.${b.kind}`, today && b.kind !== 'clues' ? b.at[0].add ? `There’s no ${b.at[0].name}` : b.at[0].name : b.title)}</h3>
        ${met.length ? `<p class="met">${met.map(x => `<b>${esc(x.see)}</b>`).join('')}</p>` : ''}${step < all.length - 1 ? btn('do hot', today ? 'Then what?' : lost ? 'Next' : b.next) : ''}</div>${screen(s, b, today, { t, rows, esc })}</div>${cited(s, at, step)}<p class="fine">Sample screens and data, not the real products</p>`, `flow ${today ? 'today' : ''}`)
  }
  const said = m.lines.filter(l => l.who), top = said.length ? `<p class="heard">${quote(said)} <b>${esc(list(names(m)))}</b></p>` : m.real ? '' : `<p class="heard">${esc(m.see)}</p>`
  const body = m.real ? `<div class="real"><p>Now watch this</p><h3>${esc(m.see)}</h3></div>`
    : `<div class="app"><div class="top"><b>${esc(w.u)}</b><span>${s.company.trim() ? `${esc(s.company)}, ` : ''}sample data</span></div><div class="view">${screens[m.kind]({ ...w, t, btn, rows, step, T: cap(w.t), roles, math: s.math })}</div></div>`
  return wrap(top, body + cited(s, at, step), m.real ? 'live' : '')
}
