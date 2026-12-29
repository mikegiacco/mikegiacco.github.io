import { tools } from './needs.js'

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json() }
const found = tools.map(t => new RegExp(`\\b${t}\\b`))
const job = (title, place, date, url, text = '') => ({ title: title.trim(), place: place || '', date: date ? new Date(date).toISOString().slice(0, 10) : '', url, tools: found.flatMap((r, i) => r.test(text) ? [i] : []) })

export const boards = {
  greenhouse: async id => (await get(`https://boards-api.greenhouse.io/v1/boards/${id}/jobs?content=true`)).jobs.map(j => job(j.title, j.location?.name, j.first_published, j.absolute_url, j.content)),
  ashby: async id => (await get(`https://api.ashbyhq.com/posting-api/job-board/${id}`)).jobs.filter(j => j.isListed !== false).map(j => job(j.title, j.location, j.publishedAt, j.jobUrl, j.descriptionPlain)),
  lever: async id => (await get(`https://api.lever.co/v0/postings/${id}?mode=json`)).map(j => job(j.text, j.categories?.location, j.createdAt, j.hostedUrl, j.descriptionPlain + JSON.stringify(j.lists)))
}

const did = "'?s? (to (acquire|buy|raise|open|expand|cut|lay off|go public)|raises|raised|hits|acquires|acquired|buys|expands|lays off|cuts|postpones|valued at|agrees to (buy|acquire))\\b", bought = '(acquires?|acquisition of|buys?|merges? with) '
export const news = async name => {
  const { hits } = await get(`https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=100&restrictSearchableAttributes=title&query=${encodeURIComponent(`"${name}"`)}&numericFilters=created_at_i>${Math.floor(Date.now() / 1000) - 31536000}`)
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), about = new RegExp(`\\b${n}${did}|${bought}${n}(?![\\w-]| [A-Z])`, 'i')
  return hits.filter((h, i) => h.url && about.test(h.title) && hits.findIndex(x => x.url === h.url) === i).slice(0, 3).map(h => ({ title: h.title, date: h.created_at.slice(0, 10), url: h.url }))
}
