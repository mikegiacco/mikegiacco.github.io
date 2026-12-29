const known = /intuit|motorola|mobil\b|shell\b|speedway|7-eleven|starbucks|dunkin|mcdonald|subway|chipotle|walgreens|\bcvs\b|target\b|walmart|amazon|whole foods|aldi|costco|t-mobile|verizon|at&t|comcast|chase\b|marriott|hilton|hyatt|anduril|h&r block|jackson hewitt|liberty tax/i
const always = /insur|account|book ?keep|payroll|tax|web ?site|phone|internet|bank|loan|lend|payment|legal|law\b|marketing|advertis|seo|logo|brand/i
const site = /clean|janitor|sign(s|age)?\b|furniture|coffee|security (camera|system|guard)|alarm|electric|plumb|hvac|paint|construct|locks|photograph|repair|pest/i
const trades = [
  ['manufacturer or wholesaler', /manufactur|wholesale|warehous|refining|slaughter|canning|poultry/, /forklift|pallet|packag|equipment|machin|safety|uniform|freight|shipping|logistic|inventory|staffing|recruit|erp|steel|robot|warehous/i, 'materials, machines and shipping'],
  ['tech or professional firm', /comput|software|\bweb\b|consult|administrative|commercial office|engineering serv|research|professional|\btax\b|account|collecting|temporary help/, /crm|customer relationship|cloud|it (support|services)|cyber|software|laptop|staffing|recruit|project management|coach|\bsales\b/i, 'clients, projects and people'],
  ['shop', /retail|sale of (?!food|liquor)|tobacco|merchandise/, /pos\b|point of sale|retail|shel(f|ves|ving)|display|packag|bags|inventory|loyalty|crm|e-?commerce|uniform|shipping/i, 'stock, payments and foot traffic'],
  ['wellness business', /hair|nail|yoga|fitness|massage|beauty|barber|tattoo|health club|spa\b/, /crm|customer relationship|booking|schedul|loyalty|linen|laundry|towel|mirror|pos\b|point of sale|flooring|music/i, 'booking, payments and keeping regulars'],
  ['health business', /health|medical|animal|veterin|nursing|dental|ambulance|clinic|practitioner|diagnostic/, /crm|customer relationship|schedul|medical|patient|scrubs|uniform|staffing|recruit|waste|billing|transport/i, 'patients, staff and paperwork'],
  ['childcare or training business', /child|tutor|school|children|educat|training/, /crm|customer relationship|schedul|toys|food|background check|software|staffing/i, 'enrollment, staff and safety'],
  ['food business', /food|dining|liquor|tavern|cater|kitchen|meat|slaughter|canning|cheese|bak(ery|ing)/, /pos\b|point of sale|food|restaurant|kitchen|uniform|linen|menu|packag|refriger|delivery|staffing|recruit|schedul|loyalty|waste|oil/i, 'suppliers, staff and payments'],
  ['garage or transport business', /tow|motor vehicle|garage|parking|filling station|freight|truck|transport/, /crm|customer relationship|tire|parts|truck|fleet|fuel|tool|equipment|uniform|schedul|dispatch|forklift/i, 'jobs, vehicles and parts'],
  ['building or repair business', /construct|contractor|heating|plumb|electrical|repair|remediation|facilities|janitor|landscap/, /crm|customer relationship|forklift|tool|equipment|truck|fleet|safety|uniform|project management|schedul|staffing|recruit|fuel|rental|lumber|steel|dispatch/i, 'crews, equipment and jobs']
].map(([label, does, buys, on]) => ({ label, does, buys, on }))
const other = { label: 'business', does: /./, buys: /crm|customer relationship/i, on: 'customers, money and the space itself' }
const cash = n => n >= 1e6 ? `$${(n / 1e6).toFixed(1).replace('.0', '')} million` : `$${Math.round(n / 1e3)},000`
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const an = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s
const what = {
  opened: f => [`${f.name} just got its first Chicago business license`, `Chicago licensed it on ${day(f.date)}${f.place ? ` in ${f.place.split(',')[0]}` : ''}, and there’s no older license under the same account.`, `It looks like ${an(f.trade.label)} at the very start. The owner is probably choosing how to handle ${f.trade.on} right now, with little or nothing to replace.`, 'Be the easy first choice. Keep it small, quick to start and simple to explain.', 'What’s still on your list for the first month?', 'It could be an older business that’s new to Chicago, or the same owner under a new name.'],
  site: f => [`${f.name} is adding another location`, `Chicago gave it a license for a new address${f.place ? ` in ${f.place.split(',')[0]}` : ''} on ${day(f.date)}. It already had one somewhere else.`, `A second place is usually when what worked for one starts to break, starting with ${f.trade.on}.`, 'Help them run both places the same way.', 'What worked at the first place that you can’t just copy to the new one?', 'They may already have a setup they copy to every new place.'],
  moved: f => [`${f.name} just moved`, `Chicago changed the address on its license on ${day(f.date)}${f.place ? `, now in ${f.place.split(',')[0]}` : ''}.`, 'A move is one of the few times a business looks again at everything it pays for.', 'Offer to sort out one thing the move left unfinished.', 'What did the move make you rethink?', 'The move may be finished and everything already set up.'],
  won: f => [`${f.name} just won ${cash(f.amount)} in government work`, `The award came from the ${f.from} on ${day(f.date)}, in ${f.does}. It counted as a small business for this award.`, `New work means more to deliver, and pressure on ${f.trade.on}. It also means money coming in.`, 'Help them deliver this one without stretching the team they have.', 'What do you need in place before the work starts?', 'It may be repeat work they already have the people and tools for.']
}
export const prepare = f => ({ ...f, board: 'new/' + f.url, fresh: true, trade: trades.find(t => t.does.test(`${f.name} ${f.does}`.toLowerCase())) || other })
export function read(f, sells) {
  const [head, text, why, angle, ask, wrong] = what[f.kind](f), fits = f.trade.buys.test(sells), basics = f.kind !== 'won' && (always.test(sells) || site.test(sells)) || f.kind === 'won' && /insur|account|book ?keep|payroll|loan|lend|bank|recruit|staffing/i.test(sells)
  const job = { title: f.kind === 'won' ? 'USAspending award record' : 'City of Chicago license record', url: f.url, date: f.date, place: f.place, clues: [], record: true }
  const main = { kind: f.kind, text, job }
  return { c: f, main, found: [main, ...f.kind === 'won' ? [] : [{ kind: 'does', text: `Licensed for: ${f.does}.` }]], score: (fits && 3) + (basics && 2) + (/opened|site/.test(f.kind) && 1), fits: fits || basics,
    says: { head, why, angle, ask, wrong, who: 'Probably the owner. The record doesn’t name them.', mail: `Hi [first name],\n\n${{ opened: `Congratulations on the new license for ${f.name}.`, site: `I saw ${f.name} is adding a new location. Congratulations.`, moved: `I saw ${f.name} just moved to a new place.`, won: `Congratulations on the new award from the ${f.from}.` }[f.kind]}\n\n${ask}\n\nI ask because we sell ${sells}, and this is often when it helps most. Worth 15 minutes next week?\n\n[Your name]` } }
}
export function find(list, sells) {
  const count = {}
  return list.filter(f => !known.test(f.name)).map(f => read(f, sells)).filter(r => r.fits).sort((a, b) => b.score - a.score || b.c.date.localeCompare(a.c.date))
    .map(r => { const k = r.c.trade.label + r.c.kind; count[k] = (count[k] || 0) + 1; return [r.score - count[k] * .6, r] }).sort((a, b) => b[0] - a[0]).map(x => x[1])
}
