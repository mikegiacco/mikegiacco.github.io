import { tools } from './needs.js'

const thing = '(team|function|business|studio|capability|practice|office|facility|factory|plant|division|arm|program|network|market|region|country|vertical|product line|category|site|hub|unit|department|organi[sz]ation|channel|brand|store|segment|campus|lab|operation)s?'
const wish = /\b(experience|ability|abilities|years|demonstrated|proven|comfort\w*|attention to|too often|knowledge of|understanding of|track record|salary|compensation|passion|familiar|degree|candidate|preferred|bonus|benefits|excited|mindset|someone who|willing|new business|equal opportunity|accommodation|proficien\w*|resourceful|(their|your) own|generational|headquartered|new-business|new hires?|new products|(great|iconic|enduring|lasting|defining|leading|world-class) (company|business)|build(ing)? a company|you (are|have|bring|thrive|enjoy|love|want|get|can)|you['’](re|ve))\b/i
const forOthers = /\b(customers?|clients?|prospects?|agencies|merchants|partners|users) /i
const fresh = new RegExp([`\\b(is|are|we['’]re) (now |also |currently )?(building|launching|creating|establishing|opening|standing up|forming|entering|expanding) [^.]{0,60}\\b${thing}\\b`, `\\b(new(ly)?|brand[- ]new|newest)[- ](formed |created |established |launched )?([\\w-]+ ){0,2}${thing}\\b`, `\\b(our|the|company['’]s|their|as the|as a|a) (very )?first ([\\w-]+ ){0,4}(hire|leader|manager|head|director|office|store|factory|team|designer|engineer|counsel|recruiter|product)\\b`, `\\b(expand(ing|s)?|expansion|entry|enter(ing)?|launch(ing)?) (\\w+ )?(into|in|across) (new |the )?[A-Z]`, `\\b(build|stand(ing)? up|establish|launch|create)(ing)? [^.]{0,70}\\b(from (scratch|the ground up|zero)|ground[- ]up)`, `\\bfounding (member|team|hire|leader|PM)`].join('|'))
const strong = /from (scratch|the ground up)|ground[- ]up|brand[- ]new|newest|newly|\bfirst\b|founding|\b(is|are|we['’]re) (now )?(building|launching|entering|opening|expanding)/i
const change = /\b(migrat(e|ing|ion) (from|to|of|our|off|away)|re-?platform|moderni[sz](e|ing|ation)|overhaul(ing)? (our|the|how)|legacy|replac(e|ing) (our|existing|manual|the)|manual (process|work)|tech(nical)? debt|consolidat(e|ing) (our|systems|tools|vendors)|(systems?|digital|finance|business) transformation|implementation of (a|our|new)|(implement|roll(ing)? out|deploy)(ing)? (a |our )?new)/i
const does = /\b(own|lead|manage|build|implement|migrat|admin|optimi|integrat|improv|configur|maintain|design|develop|support|run|oversee|roll)/i
const named = tools.map(t => new RegExp(`\\b${t}\\b`))
export const mentions = text => named.flatMap((r, i) => r.test(text) ? [i] : [])

export const plain = html => { let s = html || ''; for (let i = 0; i < 2; i++) s = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&(#39|rsquo|lsquo|apos);/g, '’').replace(/&(ldquo|rdquo);/g, '"').replace(/&[mn]dash;/g, '-').replace(/&(nbsp|#160);/g, ' ').replace(/&amp;/g, '&'); return s.replace(/<\/(p|li|div|h\d|ul|ol)>|<br ?\/?>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t\u00a0]+/g, ' ') }
export const lines = text => [...new Set(text.split(/\n+|(?<=[.!?])\s+(?=[A-Z])/).map(s => s.replace(/^[\s\-•·*]+/, '').trim()).filter(s => s.length > 45 && s.length < 330 && !/:\s*$/.test(s)))]

export function clues(all, common = () => false) {
  const own = all.filter(s => !common(s) && !wish.test(s)), out = []
  for (const s of own) {
    const kind = fresh.test(s) ? 'new' : change.test(s) && !forOthers.test(s) ? 'change' : named.some(r => r.test(s)) && does.test(s) && !forOthers.test(s) ? 'tool' : ''
    if (kind) out.push([kind, s, (kind === 'new' ? 1 + strong.test(s) * 2 : kind === 'change' ? 2 : 0) + (own.indexOf(s) < 4)])
  }
  return ['new', 'change', 'tool'].flatMap(k => out.filter(c => c[0] === k).sort((a, b) => b[2] - a[2]).slice(0, k === 'tool' ? 2 : 1))
}

export const boss = text => text.match(/\breport(?:s|ing)? (?:directly |in )*(?:in)?to (?:the |our |a )?((?=[^.,;()\n]*(?:Director|Head|VP|Vice President|Chief|Manager|Lead|Officer|President|Counsel|Controller|C[A-Z]O\b))[A-Z][\w&\/ -]{4,60}?)(?=[.,;()\n]| and | who | in | while | with | based | to )/)?.[1].trim() || ''

const round = /\b(?:our|raised|raising|recent|recently|announced|closed|completed|following|funding)\b(?:[^.]|\.\d){0,80}\bSeries ([A-K])\b|\bSeries ([A-K]) (?:company|funding|fundrais|round|startup backed)/, sum = /\braised\b[^.]{0,45}?((?:US)?[$€£][\d.,]+ ?\+?(?:[MB]\b|[mb]illion|bn))|((?:US)?[$€£][\d.,]+ ?(?:[MB]|[mb]illion)\+?) (?:in funding|raised)/i
export const funding = (all, year = new Date().getFullYear()) => {
  const text = all.filter(s => (round.test(s) || sum.test(s)) && !/experience|ideally|customers? (that|who)|startups? \(|blog post|founders?\b|deal cycle|clients|portfolio/i.test(s) && Math.max(...(s.match(/\b20[12]\d\b/g) || [year])) >= year - 2).map(s => ({ s, r: s.match(round), m: s.match(sum) }))[0]
  return text && [text.r ? `Series ${text.r[1] || text.r[2]}` : `Raised ${text.m[1] || text.m[2]}`, text.s.replace(/ ?https?:\S+/g, '').slice(0, 300)]
}
