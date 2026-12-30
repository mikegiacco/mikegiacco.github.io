import { writeFileSync } from 'node:fs'
import { board, news, row, startups } from './boards.js'
import { companies } from './companies.js'
import { local } from './local.js'

const [, , file, previous] = process.argv
const old = previous ? await fetch(previous).then(r => r.ok ? r.json() : null).catch(() => null) : null
const before = Object.fromEntries((old?.companies || []).map(c => [c.board, c]))
const today = new Date().toISOString().slice(0, 10), since = new Date(Date.now() - 300 * 864e5).toISOString().slice(0, 10)
const results = [], queue = [...companies]

await Promise.all([...Array(16)].map(async () => {
  for (let c; c = queue.shift();) {
    const was = before[c.board]
    try {
      const jobs = await board(c.board)
      if (!jobs.length) throw new Error('no jobs')
      results.push({ ...c, open: jobs.length, raised: jobs.raised, checked: today, history: { ...was?.history, [today]: jobs.length }, news: await news(c.name).catch(() => was?.news || []),
        jobs: jobs.filter(j => j.date >= since).sort((a, b) => b.date.localeCompare(a.date)).map(row) })
    } catch (e) { console.log(c.board, e.message); if (was) results.push(was) }
  }
}))
if (results.length < companies.length / 2) throw new Error('Too many boards failed, keeping the last good list')
const known = new Set(results.map(c => c.name.toLowerCase()))
results.push(...(await startups().catch(() => [])).filter(c => !known.has(c.name.toLowerCase())))
const fresh = await local(old?.fresh)
writeFileSync(file, JSON.stringify({ updated: today, fresh, companies: results.sort((a, b) => a.name.localeCompare(b.name)) }))
console.log(results.length, 'companies', results.reduce((n, c) => n + c.jobs.length, 0), 'recent jobs', fresh.length, 'small businesses')
