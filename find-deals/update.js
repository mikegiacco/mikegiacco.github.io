import { writeFileSync } from 'node:fs'
import { boards, news } from './boards.js'
import { companies } from './companies.js'

const [, , file, previous] = process.argv
const old = previous ? await fetch(previous).then(r => r.ok ? r.json() : null).catch(() => null) : null
const before = Object.fromEntries((old?.companies || []).map(c => [c.board, c]))
const today = new Date().toISOString().slice(0, 10), since = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10)
const results = [], queue = [...companies]

await Promise.all([...Array(16)].map(async () => {
  for (let c; c = queue.shift();) {
    const [site, id] = c.board.split('/'), was = before[c.board]
    try {
      const jobs = await boards[site](id)
      if (!jobs.length) throw new Error('no jobs')
      results.push({ ...c, open: jobs.length, checked: today, history: { ...was?.history, [today]: jobs.length }, news: await news(c.name).catch(() => was?.news || []),
        jobs: jobs.filter(j => j.date >= since).sort((a, b) => b.date.localeCompare(a.date)).map(j => [j.title, j.place, j.date, j.url, j.tools]) })
    } catch (e) { console.log(c.board, e.message); if (was) results.push(was) }
  }
}))
if (results.length < companies.length / 2) throw new Error('Too many boards failed, keeping the last good list')
writeFileSync(file, JSON.stringify({ updated: today, companies: results.sort((a, b) => a.name.localeCompare(b.name)) }))
console.log(results.length, 'companies', results.reduce((n, c) => n + c.jobs.length, 0), 'recent jobs')
