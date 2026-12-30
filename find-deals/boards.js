import { plain, lines, clues, boss, mentions, funding } from './clues.js'

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json() }
const job = (title, place, date, url, text) => ({ title: title.trim(), place: place || '', date: date ? new Date(date).toISOString().slice(0, 10) : '', url, text })
const read = {
  greenhouse: async id => (await get(`https://boards-api.greenhouse.io/v1/boards/${id}/jobs?content=true`)).jobs.map(j => job(j.title, j.location?.name, j.first_published, j.absolute_url, plain(j.content))),
  ashby: async id => (await get(`https://api.ashbyhq.com/posting-api/job-board/${id}`)).jobs.filter(j => j.isListed !== false).map(j => job(j.title, j.location, j.publishedAt, j.jobUrl, j.descriptionPlain || '')),
  lever: async id => (await get(`https://api.lever.co/v0/postings/${id}?mode=json`)).map(j => job(j.text, j.categories?.location, j.createdAt, j.hostedUrl, j.descriptionPlain + '\n' + plain(j.lists?.map(l => l.content).join('\n'))))
}
export const row = j => [j.title, j.place, j.date, j.url, j.clues, j.boss, j.tools]
export const sites = Object.keys(read)

export async function board(path) {
  const [site, ...id] = path.split('/'), jobs = await read[site](id.join('/')), seen = {}
  for (const j of jobs) for (const s of j.lines = lines(j.text)) seen[s] = (seen[s] || 0) + 1
  const raised = funding(Object.keys(seen).sort((a, b) => seen[b] - seen[a]))
  return Object.assign(jobs.map(j => ({ ...j, clues: clues(j.lines, s => seen[s] > 3), boss: boss(j.text), tools: mentions(j.text) })), { raised })
}

export async function open(link) {
  const m = link.match(/(greenhouse|ashby|lever)[^/]*\/(?:embed\/job_board\?for=)?([^/?#&]+)(?:\/(?:jobs\/)?([\w-]+))?/i)
  if (!m) return
  const path = `${m[1].toLowerCase()}/${decodeURIComponent(m[2])}`, jobs = await board(path)
  return { board: path, name: m[2][0].toUpperCase() + m[2].slice(1), open: jobs.length, raised: jobs.raised, jobs: (m[3] && jobs.filter(j => j.url.includes(m[3])) || jobs).map(row) }
}
export async function lookup(name) {
  for (const s of sites) { const c = await open(`https://${s}/${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`).catch(() => 0); if (c?.jobs.length) return { ...c, name } }
}
export const pasted = (text, title, date) => row({ title: title || text.trim().split('\n')[0].slice(0, 90), place: '', date, url: '', clues: clues(lines(text)), boss: boss(text), tools: mentions(text) })

const did = "'?s? (to (acquire|buy|raise|open|expand|cut|lay off|go public)|raises|raised|hits|acquires|acquired|buys|expands|lays off|cuts|postpones|valued at|agrees to (buy|acquire))\\b", bought = '(acquires?|acquisition of|buys?|merges? with) '
export const news = async name => {
  if (name === 'Radiant') return []
  const { hits } = await get(`https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=100&restrictSearchableAttributes=title&query=${encodeURIComponent(`"${name}"`)}&numericFilters=created_at_i>${Math.floor(Date.now() / 1000) - 31536000}`)
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), about = new RegExp(`\\b${n}${did}|${bought}${n}(?![\\w-]| [A-Z])`, 'i')
  return hits.filter((h, i) => h.url && about.test(h.title) && hits.findIndex(x => x.url === h.url) === i).slice(0, 3).map(h => ({ title: h.title, date: h.created_at.slice(0, 10), url: h.url }))
}

const months = ['https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=6', 'https://hn.algolia.com/api/v1/items/']
const fields = { Health: 'health|medical|clinic|patient|biotech|drug|therap', Finance: 'fintech|bank|payment|trading|insur|lending|crypto|accounting|financ', Security: 'cyber|security platform|threat', Education: 'education|students|teachers|learning platform', Energy: 'energy|solar|climate|battery|grid', Aerospace: 'aerospace|satellite|defense|drone', Logistics: 'logistics|freight|supply chain|shipping', Property: 'real estate|construction|property', Manufacturing: 'manufactur|robot|hardware|semiconductor', Media: 'games?\\b|video|music|media|publish', Retail: 'e-?commerce|retail|shopping', AI: 'ai\\b|llm|machine learning|agents' }
const field = text => Object.entries(fields).map(([k, r]) => [k, (text.match(new RegExp(`\\b(${r})`, 'gi')) || []).length]).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 1)[0]?.[0] || 'Software'
export async function startups() {
  const { hits } = await get(months[0]), threads = await Promise.all(hits.filter(h => /who is hiring/i.test(h.title)).slice(0, 2).map(h => get(months[1] + h.objectID)))
  return threads.flatMap(t => t.children).filter(x => x.text).map(x => {
    const text = plain(x.text.replace(/&#x27;/g, '’').replace(/&#x2F;/g, '/').replace(/<p>/g, '\n')), parts = text.split('\n')[0].split('|').map(s => s.trim()), all = lines(text)
    const name = parts[0].replace(/\(.*?\)|https?:\S+|\bYC.*|[*]/g, '').trim(), title = parts.slice(1).find(s => /engineer|sales|manager|lead|head|develop|design|market|account|support|scien|analyst|operat|founding|director|product/i.test(s) && !/https?:/.test(s))
    if (parts.length < 3 || !title || !name || name.length > 32 || /hiring|engineer|qualcomm|coveo|remote/i.test(name)) return
    const url = 'https://news.ycombinator.com/item?id=' + x.id, date = x.created_at.slice(0, 10), jobs = title.slice(0, 120).split(/, (?=[A-Z])| & (?=[A-Z])|; | \/ /).slice(0, 6)
    return { size: 's', industry: field(text), board: 'hn/' + x.id, name, open: jobs.length, checked: date, stage: text.slice(0, 700).match(/\b(pre-?seed|seed[- ](stage|funded)|series [a-e]\b|YC[- ]?[A-Z]’?\d\d)/i)?.[0] || '', news: [], jobs: jobs.map(t => row({ title: t, place: parts.find(s => /remote|onsite|hybrid|[A-Z][a-z]+, [A-Z]/i.test(s))?.slice(0, 60) || '', date, url, clues: clues(all), boss: '', tools: mentions(text) })) }
  }).filter((c, i, a) => c && a.findIndex(x => x?.name.toLowerCase() === c.name.toLowerCase()) === i)
}
