const address = 'https://call-prepper.mikegiacco.workers.dev/find-deals'
const send = (password, body, wait = 90000) => fetch(address, { method: 'POST', signal: AbortSignal.timeout(wait), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + encodeURIComponent(password) }, body: JSON.stringify(body) })
export const saved = () => { try { return sessionStorage.getItem('password') } catch { return null } }
export async function unlock(password) {
  const { status } = await send(password, {}, 20000).catch(() => ({}))
  if (status === 200) sessionStorage.setItem('password', password)
  return status === 200 ? '' : status === 401 ? 'That password isn’t right.' : 'The sign-in service didn’t answer. Try again in a minute.'
}
const ask = async body => { const r = await send(saved(), body); if (!r.ok) throw Error(r.status); return r.json() }

export const plan = (sells, needs) => ask({ job: 'plan', sells, needs })
export async function improve(rows, sells) {
  const input = rows.map((r, id) => ({ id, company: r.c.name, openJobs: r.c.open, clues: r.found.map(f => f.text), posts: [...new Set(r.found.flatMap(f => f.job || []))].slice(0, 4).map(j => ({ title: j.title, place: j.place, posted: j.date, says: j.clues.map(c => c[1]) })), news: (r.c.news || []).map(n => n.title) }))
  const { theories } = await ask({ job: 'theories', sells, companies: input }), source = JSON.stringify(input) + sells + ' 15 90'
  const ok = (s, max) => typeof s === 'string' && s.trim() && s.length <= max && (s.match(/\d[\d,.]*\d|\d/g) || []).every(n => source.includes(n))
  return (Array.isArray(theories) ? theories : []).filter((t, i, a) => rows[t?.id] && a.findIndex(x => x?.id === t.id) === i && ok(t.head, 140) && ok(t.why, 700))
    .map(t => ({ ...rows[t.id], better: Object.fromEntries(['head', 'why', 'angle', 'ask', 'wrong', 'mail'].filter(k => ok(t[k], 900)).map(k => [k, t[k].trim()])) }))
}
