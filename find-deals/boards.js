import { tools } from './needs.js'

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json() }
const found = tools.map(t => new RegExp(`\\b${t}\\b`))
const job = (title, place, date, url, text = '') => ({ title: title.trim(), place: place || '', date: date ? new Date(date).toISOString().slice(0, 10) : '', url, tools: found.flatMap((r, i) => r.test(text) ? [i] : []) })

export const boards = {
  greenhouse: async id => (await get(`https://boards-api.greenhouse.io/v1/boards/${id}/jobs?content=true`)).jobs.map(j => job(j.title, j.location?.name, j.first_published, j.absolute_url, j.content)),
  ashby: async id => (await get(`https://api.ashbyhq.com/posting-api/job-board/${id}`)).jobs.filter(j => j.isListed !== false).map(j => job(j.title, j.location, j.publishedAt, j.jobUrl, j.descriptionPlain)),
  lever: async id => (await get(`https://api.lever.co/v0/postings/${id}?mode=json`)).map(j => job(j.text, j.categories?.location, j.createdAt, j.hostedUrl, j.descriptionPlain + JSON.stringify(j.lists)))
}

const growth = /\b(rais|series [a-h]\b|fund|valu|acqui|buys|ipo|launch|expand|expan|open(s|ing) |hir(es|ing)|revenue|partner|layoff|lays off|cut(s|ting) )/i
export const news = async name => (await get(`https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=50&restrictSearchableAttributes=title&query=${encodeURIComponent(`"${name}"`)}&numericFilters=created_at_i>${Math.floor(Date.now() / 1000) - 31536000}`)).hits
  .filter(h => h.url && h.title.includes(name) && growth.test(h.title)).slice(0, 4).map(h => ({ title: h.title, date: h.created_at.slice(0, 10), url: h.url }))
