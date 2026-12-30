import { words, list, single } from './plan.js'
const cap = s => s[0].toUpperCase() + s.slice(1), first = x => x.knows.split(',')[0].trim()

// One of each main job, and anything extra feeds the story as a source
export function layout(s) {
  const by = type => s.stack.filter(t => t.type === type), pick = type => { const all = by(type); return all.find(t => t.add) || all[0] }
  const hub = by('hub').find(t => !t.add) || by('hub')[0] || { name: s.offer.trim() || 'Your product', type: 'hub', job: 'Main work app', knows: '', add: true, own: true }, data = pick('data')
  const sources = s.stack.filter(t => t.type === 'source' || (t.type === 'hub' && t !== hub) || (t.type === 'data' && t !== data))
  const ai = by('ai').sort((a, b) => (a.name === 'Claude') - (b.name === 'Claude'))
  return { sources, link: by('link'), data, hub, ai, chat: by('chat'), reach: by('reach'), report: by('report') }
}

export function beats(s, today) {
  const l = layout(s), { o, t } = words(s), hub = l.hub.name, src = l.sources, all = list(src.map(x => x.name)), feeds = src.length > 1 ? all : src[0]?.name
  const beat = (at, title, now, gone, say, next = 'Next', more) => ({ at, title, now, gone, say, next, ...more })
  return [
    src.length && beat(src, src.length > 1 ? `The first signs are in ${all}` : `The first sign is in ${feeds}`, src.length > 1 ? 'Each system has a piece. Nobody has the whole story.' : 'The clue is sitting here, and nobody’s looking.', '', 'This is where it starts. Nothing looks wrong yet, unless you know where to look.', 'Follow it', { kind: 'clues' }),
    ...l.link.slice(0, 1).map(x => beat([x], `${x.name} passes it on`, 'Someone exports a file and loads it by hand.', 'Someone exports a file and loads it by hand.', 'Nobody had to export anything. It moved as soon as it changed.', 'Next', { kind: 'pass' })),
    l.data && beat([l.data], `${l.data.name} puts the pieces together`, 'Someone opens each system and tries to match them up.', 'Someone opens each system and tries to match them up.', `Same ${o}, different systems. This is the first time they’re in one place.`, 'Next', { kind: 'join' }),
    beat([l.hub], `It shows up in ${hub}`, l.hub.add ? 'There’s no one place to see it.' : `${hub} says everything’s fine, because it only knows its own part.`, 'There’s no one place to see it.', `This is where your team already is. The ${o} that needs them is at the top.`, l.ai.length ? 'Ask for help' : 'Take it on', { kind: 'hub' }),
    ...l.ai.slice(0, 1).map(x => beat([x], `${x.name} works out the next step`, 'Someone reads everything and decides what to do. If they have time.', 'Someone reads everything and decides what to do. If they have time.', 'It did the reading. A person still makes the call.', l.ai[1] ? 'Next' : 'Approve', { kind: 'think' })),
    ...l.ai.slice(1, 2).map(x => beat([x], `${x.name} writes the first draft`, 'Someone starts from a blank page.', 'Someone starts from a blank page.', 'Read it out loud. Ask what they’d change.', 'Approve', { kind: 'draft' })),
    ...l.chat.slice(0, 1).map(x => beat([x], `The right person hears about it in ${x.name}`, 'They find out when someone complains.', 'They have to go looking for it.', 'One message, to one person, with everything they need.', 'Next', { kind: 'tell' })),
    ...l.reach.slice(0, 1).map(x => beat([x], `The customer hears from you through ${x.name}`, 'The customer hears nothing.', 'Someone writes to each customer one by one.', 'This is the only part your customer sees.', 'Next', { kind: 'reach' })),
    src.length && beat([src[0]], `${src[0].name} gets updated too`, 'Someone types it in again, or nobody does.', '', `Nobody typed this twice. ${src[0].name} stays the place you trust.`, 'Next', { kind: 'back', back: true }),
    ...l.report.slice(0, 1).map(x => beat([x], `${x.name} shows whether it’s working`, 'Someone builds the report on Friday.', 'Someone builds the report on Friday.', 'This is the one I’d put on the wall.', 'What changed?', { kind: 'report' })),
    !today && beat([], 'What changed', '', '', 'Stop here and let them talk first.', '', { kind: 'sum' })
  ].filter(Boolean)
}

// Which of their needs the walk-through already answers, and at which step
const answers = { catch: ['hub'], find: ['join', 'hub'], auto: ['think', 'pass'], connect: ['back', 'pass'], report: ['report'] }
export const answered = (s, kind) => s.stack.length ? answers[kind]?.map(k => beats(s).findIndex(b => b.kind === k)).find(i => i >= 0) ?? -1 : -1

export function map(s, step, today, esc) {
  const l = layout(s), b = beats(s, today), now = b[step], off = t => today ? t.add : s.off.includes(t.name)
  const cols = [l.sources, [...l.link.slice(0, 1), l.data].filter(Boolean), [l.hub], [...l.ai.slice(0, 2), ...l.chat.slice(0, 1), ...l.reach.slice(0, 1), ...l.report.slice(0, 1)]].filter(c => c.length)
  const W = 1000, w = cols.length > 3 ? 200 : 230, H = Math.max(2.4, ...cols.map(c => c.length)) * 88, pos = new Map()
  cols.forEach((c, i) => c.forEach((t, j) => pos.set(t, [cols.length > 1 ? 4 + i * (W - w - 8) / (cols.length - 1) : (W - w) / 2, H * (j + .5) / c.length - 32])))
  const mid = [l.link[0], l.data].filter(Boolean), chain = [...mid, l.hub], edges = [...l.sources.map(x => [x, chain[0]]), ...chain.slice(1).map((x, i) => [chain[i], x]), ...(cols.at(-1)[0] === l.hub ? [] : cols.at(-1).map(x => [l.hub, x]))]
  const seen = new Set(b.slice(0, step + 1).flatMap(x => x.at)), live = ([x, y]) => now.back ? x === now.at[0] || chain.includes(x) && chain.includes(y) : now.at.includes(y)
  const line = ([x, y]) => { const [ax, ay] = pos.get(x), [bx, by] = pos.get(y); return ax === bx ? `M${ax + w / 2} ${ay + 64}V${by}` : `M${ax + w} ${ay + 32}C${(ax + w + bx) / 2} ${ay + 32} ${(ax + w + bx) / 2} ${by + 32} ${bx} ${by + 32}` }
  const cut = ([x, y]) => off(x) || off(y) || today && y !== l.hub && chain.includes(y) || today && y === l.hub
  return `<div class="map"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="How the systems connect">
    ${edges.map(e => `<path d="${line(e)}" class="${cut(e) ? 'cut' : seen.has(e[1]) && seen.has(e[0]) ? 'seen' : ''} ${!cut(e) && live(e) ? 'live' : ''} ${now.back ? 'rev' : ''}"/>`).join('')}
    ${[...pos].map(([t, [x, y]]) => { const long = t.name.length > 15, name = long ? t.name.slice(0, 14).trim() + '…' : t.name
      return `<g transform="translate(${x} ${y})" class="node ${off(t) ? 'off' : ''} ${now.at.includes(t) ? 'at' : seen.has(t) ? 'seen' : ''}" ${t.add && !today && !t.own ? `data-do="off" data-k="${esc(t.name)}" role="button" tabindex="0" aria-pressed="${off(t)}" aria-label="${off(t) ? 'Put back' : 'Take away'} ${esc(t.name)}"` : ''}><title>${esc(t.name)}</title><rect width="${w}" height="64" rx="16"/><text x="18" y="28">${esc(name)}</text><text x="18" y="50" class="new">${off(t) ? today ? 'Not there yet' : 'Taken away' : (t.add ? 'New: ' : '') + t.job}</text></g>` }).join('')}</svg></div>`
}

export const missing = (s, b) => (b.kind === 'hub' ? [layout(s).link[0], layout(s).data, ...b.at] : b.at).find(x => x && s.off.includes(x.name))
export function screen(s, b, today, { t, rows, esc }) {
  const l = layout(s), src = l.sources, gone = !today && missing(s, b), row = t('row.0', rows[0])
  const clue = (x, i) => t('flow.clue' + i, `Something changed in the ${first(x) || 'data'}`), plan = t('flow.plan', 'Get in touch today, before this turns into a bigger problem')
  if (gone || today && b.kind !== 'clues') return `<div class="box gapbox"><h4>${today ? 'Today' : `Without ${esc(gone.name)}`}</h4><p>${t(`flow.${today ? 'now' : 'gone'}.${b.kind}`, today || b.kind === 'hub' ? b.now : b.gone)}</p></div>`
  const says = (who, text, cls = '') => `<div class="say ${cls}"><b>${who}</b><p>${text}</p></div>`, person = esc((s.people[0]?.name) || 'You'), read = src.length ? src : [l.hub]
  const body = {
    clues: () => `<div class="pieces">${src.map((x, i) => `<div class="box"><h4>${esc(x.name)}</h4><p class="fine">${esc(x.job)}${x.knows ? `: ${esc(x.knows)}` : ''}</p><p>${row}</p><b>${clue(x, i)}</b></div>`).join('')}</div>`,
    pass: () => `<div class="pieces"><div class="box"><h4>${esc(read[0].name)}</h4><b>${clue(read[0], 0)}</b></div><i class="wire on"></i><div class="box"><h4>${esc((l.data || l.hub).name)}</h4><b>${t('flow.moved', 'Arrived by itself')}</b></div></div>`,
    join: () => `<h4>${row}</h4><ul class="found">${src.map((x, i) => `<li style="--i:${i}"><span>From ${esc(x.name)}</span><b>${clue(x, i)}</b></li>`).join('')}</ul><em>${src.length > 1 ? `${src.length} systems, one record` : 'Matched to the right record'}</em>`,
    hub: () => `${rows.slice(0, 4).map((r, i) => `<div class="row ${i ? '' : 'on'}"><b>${t('row.' + i, r)}</b><em class="${i ? '' : 'bad'}">${i ? 'On track' : 'Needs you'}</em></div>${i ? '' : `<p class="alert">${t('flow.why', src.length ? `${cap(list(src.map(x => first(x) || x.name)))} changed` : 'Something changed and nobody has picked it up')}</p>`}`).join('')}`,
    think: () => `${says(person, `${t('flow.ask', 'What should we do about')} ${row}?`, 'me')}<ul class="found ticks">${read.map((x, i) => `<li style="--i:${i}">Read ${esc(x.knows || x.name)}${x.knows ? ` from ${esc(x.name)}` : ''}</li>`).join('')}</ul>${says(esc(b.at[0]?.name || ''), plan)}<em>Waiting for ${person} to approve</em>`,
    draft: () => `${says(esc(b.at[0]?.name || ''), t('flow.draft', 'Hi, I noticed something changed and wanted to check in. Can we talk tomorrow?'))}<em>Waiting for ${person} to approve</em>`,
    tell: () => `<h4>#${esc(words(s).t.replace(/\s+/g, '-'))}</h4>${says(esc(l.hub.name), `<b>${row}</b> ${t('flow.msg', 'needs you today. Here’s what happened and what to do next.')}`)}${says(person, t('flow.reply', 'On it. Calling now.'), 'me')}`,
    reach: () => says('To the customer', t('flow.reach', 'We noticed something wasn’t right, so we’ve already started on it.')),
    back: () => `<h4>${row}</h4><div class="row"><b>${clue(src[0], 0)}</b><em>Before</em></div><div class="row on"><b>${t('flow.back', 'Updated with what was agreed')}</b><em>Just now</em></div>`,
    report: () => `<h4>${t('flow.report', 'Caught in time, by week')}</h4><div class="bars small">${[2, 3, 3, 5, 6, 8].map((n, i) => `<div class="${i > 2 ? 'on' : ''}"><i style="height:${n * .7}em"></i><span>Wk ${i + 1}</span></div>`).join('')}</div>`,
    sum: () => { const all = beats(s).filter(x => /join|pass|hub|think|draft|tell|report/.test(x.kind)).slice(0, 4), out = x => missing(s, x)
      return `<table><tr><th>Today</th><th>With the new setup</th></tr>${all.map(x => `<tr><td>${t('flow.now.' + x.kind, x.now)}</td><td class="${out(x) ? 'gapbox' : ''}">${out(x) ? `Still like today, without ${esc(out(x).name)}` : t('flow.fixed.' + x.kind, x.title)}</td></tr>`).join('')}</table>` }
  }[b.kind]()
  return /clues|pass|sum/.test(b.kind) ? body : `<div class="app"><div class="top"><b>${esc(b.at[0].name)}</b><span>Sample ${esc(b.at[0].knows) || 'data'}</span></div><div class="view">${body}</div></div>`
}
