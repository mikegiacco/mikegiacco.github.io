export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)

export function slideHTML(s, name, edit) {
  const t = (path, tag, cls = '') => {
    const v = path.split('.').reduce((o, k) => o?.[k], s)
    return v ? `<${tag} class="${cls}" ${edit ? `contenteditable="plaintext-only" spellcheck="false" data-edit="${path}"` : ''}>${esc(v)}</${tag}>` : ''
  }
  const each = f => s.points.map((_, i) => f('points.' + i, i)).join('')
  const size = s.points.some(p => p.text.length > 95) ? 'long' : ''
  const body = {
    cover: () => `<div class="fade">${t('title', 'h3')}${t('points.0.text', 'p')}</div>`,
    quotes: () => `${t('title', 'h3')}<div class="cols ${size}">${each(p => `<blockquote>${t(p + '.text', 'p')}${t(p + '.who', 'cite')}</blockquote>`)}</div>`,
    number: () => `${t('title', 'h3')}<div>${t('number', 'strong')}${t('points.0.text', 'p')}</div>`,
    points: () => `${t('title', 'h3')}<div class="list ${size}">${each(p => `<div>${t(p + '.label', 'h4')}${t(p + '.text', 'p')}</div>`)}</div>`,
    steps: () => `${t('title', 'h3')}<div class="cols line">${each(p => `<div>${t(p + '.label', 'h4')}${t(p + '.text', 'p')}</div>`)}</div>`,
    ask: () => `${t('title', 'h3')}${t('points.0.text', 'strong')}`
  }[s.layout]()
  return `<div class="slide"><div class="in ${s.layout}">${body}${s.layout === 'cover' ? '' : `<small>${esc(name)}</small>`}</div></div>`
}

export async function powerpoint({ slides, name }) {
  if (!window.PptxGenJS) await new Promise((onload, onerror) => document.head.append(Object.assign(document.createElement('script'), { src: 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js', onload, onerror })))
  const pptx = new PptxGenJS(), green = '14492D', pale = 'B5DCC5', black = '000000', white = 'FFFFFF'
  pptx.layout = 'LAYOUT_WIDE'
  for (const s of slides) {
    const dark = /cover|number|ask/.test(s.layout), ink = dark ? white : black, page = pptx.addSlide(), n = s.points.length
    page.background = { color: s.layout === 'number' ? green : dark ? black : white }
    const put = (text, x, y, w, h, fontSize, more) => text && page.addText(text, { x, y, w, h, fontSize, color: ink, fontFace: 'Arial', valign: 'top', margin: 0, fit: 'shrink', ...more })
    const title = s.layout === 'cover' ? [.8, 3.4, 11.7, 1.9, 60] : s.layout === 'points' ? [.8, .8, 4, 5, 38] : [.8, .7, 11.7, 1, s.layout === 'ask' || s.layout === 'number' ? 24 : 38]
    put(s.title, ...title, { bold: true, ...(s.layout === 'cover' && { valign: 'bottom' }) })
    if (s.layout === 'cover') put(s.points[0].text, .8, 5.6, 11.7, .8, 24, { color: pale })
    if (s.layout === 'ask') put(s.points[0].text, .8, 2.2, 11.7, 4, 54, { bold: true })
    if (s.layout === 'number') { put(s.number, .8, 1.9, 11.7, 2.4, 130, { bold: true }); put(s.points[0].text, .8, 4.8, 9.5, 1.6, 26) }
    s.points.forEach((p, i) => {
      const w = 11.7 / n, x = .8 + i * w, h = 5.9 / n, y = .8 + i * h
      if (s.layout === 'points') {
        page.addShape('line', { x: 5.4, y, w: 7.1, h: 0, line: { color: green, width: 1.5 } })
        put(p.label, 5.4, y + .15, 7.1, .4, 16, { bold: true, color: green })
        put(p.text, 5.4, y + (p.label ? .55 : .2), 7.1, h - .7, 22)
      }
      if (/quotes|steps/.test(s.layout)) {
        page.addShape('line', { x, y: 2.6, w: w - .4, h: 0, line: { color: green, width: 3 } })
        put(p.label, x, 2.85, w - .4, .5, 20, { bold: true, color: green })
        put(p.text, x, p.label ? 3.45 : 2.9, w - .4, 2.6, 22)
        put(p.who, x, 6.2, w - .4, .4, 14, { color: green, bold: true })
      }
    })
    page.addNotes([`WHAT TO LAND\n${s.land}`, `HOW TO SAY IT\n${s.say}`, ...s.qa.map(q => `${q.who.toUpperCase()} MAY ASK: ${q.q}\nHow to answer: ${q.a}${q.proof ? `\nUse this: ${q.proof}` : ''}\nAvoid: ${q.avoid}`)].join('\n\n'))
  }
  return pptx.writeFile({ fileName: `${name} deck.pptx` })
}
