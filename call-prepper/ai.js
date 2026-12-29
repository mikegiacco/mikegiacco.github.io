export const address = 'https://call-prepper.mikegiacco.workers.dev'

const send = (password, body, wait) => fetch(address, { method: 'POST', signal: AbortSignal.timeout(wait), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + encodeURIComponent(password) }, body: JSON.stringify(body) })
export const saved = () => sessionStorage.getItem('password')

export async function unlock(password) {
  const { status } = await send(password, {}, 20000).catch(() => ({}))
  if (status === 200) sessionStorage.setItem('password', password)
  return status === 200 ? '' : status === 401 ? 'That password isn’t right.' : 'The sign-in service didn’t answer. Try again in a minute.'
}

const flat = s => s.toLowerCase().replace(/[“”"]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.\s]+$/, '')

export function merge(draft, better, { files, ...deal }) {
  const source = flat(files.map(f => f.text).join(' ') + ' ' + JSON.stringify(deal))
  const quoted = s => typeof s === 'string' && s.length > 8 && source.includes(flat(s))
  const ok = (s, max = 400) => typeof s === 'string' && s.trim() && s.length <= max && (s.match(/\d[\d,.]*\d|\d/g) || []).every(n => source.includes(n))
  const points = (now, next, exact) => Array.isArray(next) && next.length && next.length <= Math.max(3, now.length) && next.every(p => ok(p?.text, 170) && (!exact || quoted(p.text)))
    ? next.map((p, i) => ({ text: p.text, label: ok(p.label, 40) ? p.label : now[i]?.label, who: exact && source.includes(flat(String(p.who || '-'))) ? p.who : undefined })) : now
  const slides = draft.slides.map(s => {
    const n = better.slides?.find(x => x?.kind === s.kind && (x.group || '') === (s.group || ''))
    if (!n) return s
    const qa = (Array.isArray(n.qa) ? n.qa : []).filter(q => draft.groups.includes(q?.who) && ok(q.q) && ok(q.a, 600) && ok(q.avoid)).slice(0, 3)
      .map(q => ({ ...q, proof: quoted(q.proof) ? q.proof : '', file: files.find(f => q.proof && flat(f.text).includes(flat(String(q.proof))))?.name }))
    return { ...s, ...Object.fromEntries(['title', 'land', 'say'].filter(k => ok(n[k], k === 'title' ? 80 : 500)).map(k => [k, n[k]])), qa: qa.length ? qa : s.qa,
      points: /thanks|ask|proof|map/.test(s.kind) ? s.points : points(s.points, n.points, s.kind === 'heard'), ...(s.after && { after: points(s.after, n.after) }) }
  })
  const gaps = (Array.isArray(better.gaps) ? better.gaps : []).filter(g => ok(g)).slice(0, 6)
  return { ...draft, slides, gaps: gaps.length ? gaps : draft.gaps }
}

export async function improve(draft, state) {
  const room = 40000 / state.files.length
  const { files, ai, ...deal } = state
  const r = await send(saved(), { deal, materials: files.map(f => ({ side: f.side, text: f.text.slice(0, room) })), draft: { slides: draft.slides.map(({ layout, ...s }) => s), gaps: draft.gaps } }, 120000)
  if (!r.ok) throw Error(r.status)
  return merge(draft, await r.json(), state)
}
