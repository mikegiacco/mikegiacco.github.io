// What a document has to talk about to back up each kind of need
const about = {
  catch: /\b(alert\w*|early|earlier|sooner|flag\w*|notif\w*|warn\w*|detect\w*|at risk|before (it|they|a)|spot(s|ted)?|churn|retention)\b/gi,
  find: /\b(search\w*|one (place|view|profile|record)|single (view|profile|record)|history|unif\w*|match\w*|side by side)\b/gi,
  auto: /\b(automat\w*|by hand|manual\w*|hours?|saves?|saved|faster|draft\w*|minutes)\b/gi,
  report: /\b(dashboards?|reports?|reporting|measur\w*|metrics?|track\w*|weekly)\b/gi,
  connect: /\b(connect\w*|integrat\w*|sync\w*|apis?|import\w*|existing|two.way|writes? back)\b/gi,
  safe: /\b(permission\w*|access|encrypt\w*|secur\w*|audit\w*|complian\w*|privacy|roles?)\b/gi,
  approve: /\b(approv\w*|audit\w*|record of|polic(y|ies)|complian\w*|inspect\w*|sign.?off)\b/gi,
  start: /\b(weeks?|days?|train\w*|roll.?out|pilot\w*|trial|onboard\w*|support|phases?|go live|adopt\w*)\b/gi,
  own: /\b(customers?|clients?|results?|visit\w*|on site|demonstrat\w*|in use|tr(y|ied))\b/gi,
  money: /([$€£]\s?\d)|\b(costs?|pric\w*|pay ?back|returns?|sav(ed|ings?)|revenue|budget|per (month|year|user))\b/gi
}
const stems = s => new Set((s.toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter(w => !/^(this|that|with|what|your|they|their|them|have|from|will|need|when|does|about|into|still|then|than|every|before|after|there|where|which|would|could)$/.test(w)).map(w => w.slice(0, 6)))
export const tidy = text => text.replace(/\r/g, '').replace(/([^\n.!?:])\n(?=[a-z])/g, '$1 ')

export const passages = d => [...d.text.matchAll(/[^\n.!?]+(?:[.!?](?!\s|$)[^\n.!?]*)*[.!?]*/g)].map(m => {
  const lead = m[0].match(/^[\s•●▪*–-]*/)[0].length, raw = m[0].slice(lead).trimEnd()
  return { doc: d.name, text: raw.replace(/\s+/g, ' '), at: m.index + lead, end: m.index + lead + raw.length }
}).filter(p => { const n = p.text.split(' ').length; return n > 4 && n < 50 })

export function candidates(s, { kind, text = '', tools = [] }) {
  const want = stems(text)
  return s.docs.flatMap(passages).map(p => {
    const hits = (p.text.match(about[kind]) || []).length, same = [...stems(p.text)].filter(w => want.has(w)).length, named = tools.some(n => p.text.toLowerCase().includes(n.toLowerCase()))
    return { ...p, score: hits && (!tools.length || named) ? Math.min(hits, 3) * 2 + Math.min(same, 3) * 1.5 + (named ? 2 : 0) + (/\d/.test(p.text) && /money|catch|auto|own/.test(kind) ? 1.5 : 0) : 0 }
  }).filter(p => p.score >= 3).sort((a, b) => b.score - a.score).slice(0, 5)
}

// The line that backs up one point: AI's choice first, then the best match, unless they picked another or none
export function support(s, point) {
  if (!point || !s.docs.length) return
  const ai = s.proof[point.key], found = candidates(s, point), all = ai ? [ai, ...found.filter(p => p.text !== ai.text)] : found, n = s.picks[point.key] ?? 0
  return n < 0 || !all.length ? undefined : { ...all[n % all.length], total: all.length }
}
