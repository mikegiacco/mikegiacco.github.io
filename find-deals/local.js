const chicago = 'https://data.cityofchicago.org/resource/r5kz-chrr.json'
const get = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(40000) }).then(r => { if (!r.ok) throw new Error(url.slice(0, 60) + ' ' + r.status); return r.json() })
const ask = q => get(`${chicago}?${new URLSearchParams(q)}`)
const ago = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10)
const firm = /\b(l\.?l\.?c|inc|corp|corporation|ltd|limited|l\.?l\.?p|p\.?c|company|co)\b\.?/i
const small = /^(and|of|the|for|at|on|in|to|a|by)$/i
const tidy = s => { const n = s.replace(/,? *\b(l\.?l\.?c|inc|incorporated|corp|corporation|ltd|limited|l\.?l\.?p|p\.?c|co|company)\b\.?/gi, '').replace(/\s+/g, ' ').replace(/[\s,.&]+$/, '').trim()
  return n !== n.toUpperCase() ? n : n.replace(/[A-Z0-9'’]+/g, (w, i) => i && small.test(w) ? w.toLowerCase() : w.length < 4 && !/[AEIOUY]/.test(w) || /\d/.test(w) ? w : w[0] + w.slice(1).toLowerCase()).replace(/(['’])S\b/g, '$1s') }

async function licenses() {
  const rows = (await ask({ $where: `application_type in('ISSUE','C_LOC') and license_status='AAI' and date_issued>'${ago(45)}'`, $limit: 5000, $order: 'date_issued DESC' }))
    .filter(x => firm.test(x.legal_name) && x.city === 'CHICAGO' && x.address && !/redacted/i.test(x.address) && !/event|peddler|pop-up|raffle|gaming|booting|pharmaceutical|performer/i.test(x.license_description) && !/home.based|flea market/i.test(x.business_activity || ''))
  const ids = [...new Set(rows.map(x => x.account_number))], past = []
  for (let i = 0; i < ids.length; i += 100) past.push(...await ask({ $select: 'account_number,site_number,min(date_issued) as first', $where: `account_number in(${ids.slice(i, i + 100).map(n => `'${n}'`)})`, $group: 'account_number,site_number', $limit: 5000 }))
  const seen = {}
  for (const x of rows) {
    const mine = past.filter(p => p.account_number === x.account_number), first = p => (p?.first || '').slice(0, 10) >= ago(45)
    const kind = x.application_type === 'C_LOC' ? 'moved' : mine.every(first) ? 'opened' : first(mine.find(p => p.site_number === x.site_number)) ? 'site' : 0
    const k = x.account_number + kind, area = tidy(x.community_area_name || x.neighborhood || '')
    if (kind) (seen[k] ||= { name: tidy(x.doing_business_as_name || x.legal_name), kind, date: x.date_issued.slice(0, 10), place: area && `${area}, Chicago`, url: `${chicago}?license_id=${x.license_id}`, does: new Set() }).does.add((x.business_activity || x.license_description).split(' | ')[0])
  }
  return Object.values(seen).map(s => ({ ...s, does: [...s.does].join('; ').slice(0, 160) }))
}

async function contracts() {
  const pages = await Promise.all([1, 2, 3, 4].map(page => get('https://api.usaspending.gov/api/v2/search/spending_by_award/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
    filters: { time_period: [{ start_date: ago(30), end_date: ago(0), date_type: 'new_awards_only' }], award_type_codes: ['B', 'C', 'D'], recipient_type_names: ['small_business'], award_amounts: [{ lower_bound: 250000, upper_bound: 3000000 }] },
    fields: ['Recipient Name', 'Award Amount', 'Base Obligation Date', 'Awarding Agency', 'NAICS', 'Recipient Location', 'generated_internal_id'], limit: 100, page, sort: 'Award Amount', order: 'desc' }) })))
  const seen = new Set()
  return pages.flatMap(p => p.results).filter(x => x.NAICS && x['Base Obligation Date'] && !seen.has(x['Recipient Name']) && seen.add(x['Recipient Name'])).map(x => { const at = x['Recipient Location'] || {}
    return { name: tidy(x['Recipient Name']), kind: 'won', date: x['Base Obligation Date'], place: [at.city_name && tidy(at.city_name), at.state_code].filter(Boolean).join(', '), url: `https://www.usaspending.gov/award/${encodeURIComponent(x.generated_internal_id)}`, does: x.NAICS.description.toLowerCase(), amount: Math.round(x['Award Amount']), from: x['Awarding Agency'] } })
}

export const local = async old => {
  const keep = (list, test) => list.catch(e => { console.log(e.message); return (old || []).filter(test) })
  return (await Promise.all([keep(licenses(), x => x.kind !== 'won'), keep(contracts(), x => x.kind === 'won')])).flat()
}
