export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)
export const plain = s => s.replace(/\*/g, '')
const greens = ['#14492d', '#3c8a61', '#0b2a1a', '#6fae8c', '#1f6b43', '#a3cdb6', '#2a5b41'], ink = '#0d1f15'
const uri = svg => 'data:image/svg+xml,' + encodeURIComponent(svg)

const tree = (x, y, h) => [0, 1, 2].map(i => `<path d="M${x} ${y - h + i * h * .24}l${h * (.13 + i * .06)} ${h * .38}h${-h * (.26 + i * .12)}z"/>`).join('')
const row = (n, y, h, color) => `<g fill="${color}"><path d="M0 ${y}q400-60 800-10t800-20V900H0z"/>${Array.from({ length: n }, (_, i) => { const x = (i + .5) * 1600 / n + (i * 37 % 50), edge = Math.abs(x - 800) / 800; return tree(x, y + 20, h * (.35 + edge * edge) * (.8 + i * 7 % 5 / 10)) }).join('')}</g>`
const scene = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#d3e8dc"/><stop offset="1" stop-color="#f6fbf8"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/>${row(19, 850, 190, '#b9d8c6')}${row(13, 885, 150, '#3c8a61')}</svg>`)
document.documentElement.style.setProperty('--scene', `url("${scene}")`)

function ring(names, active = -1, label = true) {
  const n = names.length, r = 150, c = 2 * Math.PI * r
  const arcs = names.map((_, i) => `<circle r="${r}" fill="none" stroke="${active < 0 || active === i ? greens[active < 0 ? i % 7 : 0] : '#bfdccb'}" stroke-width="84" stroke-dasharray="${c / n - (n > 1 ? 6 : 0)} ${c}" transform="rotate(${360 / n * i - 90})"/>`).join('')
  const pills = names.map((name, i) => {
    const a = (i + .5) / n * 2 * Math.PI, t = name.length > 22 ? name.slice(0, 21) + '…' : name, w = t.length * 12 + 44
    return `<g transform="translate(${Math.sin(a) * 215} ${-Math.cos(a) * 195})"><rect x="${-w / 2}" y="-24" width="${w}" height="48" rx="24" fill="#fff" stroke="${greens[i % 7]}" stroke-width="3"/><text text-anchor="middle" y="8" font-family="Figtree,Arial,sans-serif" font-size="22" font-weight="700" fill="${ink}">${esc(t)}</text></g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="${label ? '-360 -270 720 540' : '-200 -200 400 400'}">${label ? '<circle r="108" fill="#fff"/>' : ''}${arcs}${label ? pills : ''}</svg>`
}

export function slideHTML(s, deck, edit) {
  const t = (path, tag, cls = '') => {
    const v = path.split('.').reduce((o, k) => o?.[k], s)
    return v ? `<${tag} class="${cls}" ${edit ? `contenteditable="plaintext-only" spellcheck="false" data-edit="${path}"` : ''}>${esc(v).replace(/\*(.+?)\*/g, '<em>$1</em>')}</${tag}>` : ''
  }
  const each = (f, list = 'points') => (s[list] || []).map((_, i) => f(`${list}.${i}`, i)).join('')
  const card = p => `<div class="card">${t(p + '.label', 'h4')}${t(p + '.text', 'p')}${t(p + '.who', 'cite')}</div>`
  const cards = arrows => `<div class="row ${arrows ? 'arrows' : ''} ${s.points.some(p => p.text.length > 90) ? 'long' : ''}">${each(card)}</div>`
  const body = {
    cover: () => `<i></i><div>${t('title', 'h3')}${t('points.0.text', 'p')}</div>`,
    thanks: () => `${t('title', 'h3')}${t('text', 'p')}<div class="faces">${each((p, i) => `<div><b>${esc(s.points[i].text[0])}</b>${t(p + '.text', 'span')}</div>`)}</div>`,
    cards: () => `${t('title', 'h3')}${cards()}${s.group ? `<div class="mini">${ring(deck.groups, deck.groups.indexOf(s.group), false)}</div>` : ''}`,
    gap: () => `${t('title', 'h3')}<div class="sides"><div class="card"><h4>Today</h4>${each(p => t(p + '.text', 'p'))}</div>${s.number ? t('number', 'strong', s.number.length > 8 ? 'small' : '') : '<strong>to</strong>'}<div class="card dark"><h4>What it could look like</h4>${each(p => t(p + '.text', 'p'), 'after')}</div></div>`,
    list: () => `${t('title', 'h3')}<ol class="card">${each(p => `<li>${t(p + '.text', 'p')}</li>`)}</ol>`,
    ring: () => `<div>${t('title', 'h3')}<ul>${each(p => `<li>${t(p + '.label', 'b')}${t(p + '.text', 'span')}</li>`)}</ul></div>${ring(deck.groups)}`,
    story: () => `<div>${t('title', 'h3')}${each(p => t(p + '.text', 'p', 'card'))}</div><div class="card dark">${t('number', 'strong', s.number.length > 6 ? 'small' : '')}<span>from a real customer</span></div>`,
    steps: () => `${t('title', 'h3')}${cards(true)}`,
    ask: () => `<div>${t('title', 'h3')}${t('points.0.text', 'strong')}</div>`
  }[s.layout]()
  return `<div class="slide"><div class="in ${s.layout}">${body}</div></div>`
}

async function picture(src, w, h, crop) {
  const img = Object.assign(new Image(), { src }), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d')
  await img.decode()
  if (crop) { x.beginPath(); x.ellipse(w * .62, h * .5, w * .62, h * .78, 0, 0, 7); x.clip() }
  const k = Math.max(w / img.width, h / img.height)
  x.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k)
  return c.toDataURL('image/png')
}

export async function powerpoint(deck) {
  if (!window.PptxGenJS) await new Promise((onload, onerror) => document.head.append(Object.assign(document.createElement('script'), { src: 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js', onload, onerror })))
  const pptx = new PptxGenJS(), green = '14492D', dark = '0D1F15', white = 'FFFFFF'
  const [back, forest] = await Promise.all([picture(scene, 1600, 900), picture(new URL('../hero.webp', import.meta.url).href, 900, 1012, true)])
  pptx.layout = 'LAYOUT_WIDE'
  for (const s of deck.slides) {
    const page = pptx.addSlide(), n = s.points.length, bold = true
    page.background = s.layout === 'ask' ? { color: green } : { data: back }
    const put = (text, x, y, w, h, fontSize, more) => text && page.addText(text.split('*').map((text, i) => ({ text, options: i % 2 ? { color: more?.accent || '2F7D55' } : {} })).filter(r => r.text), { x, y, w, h, fontSize, color: dark, fontFace: 'Arial', valign: 'top', margin: 0, fit: 'shrink', ...more })
    const box = (x, y, w, h, color = white) => page.addShape('roundRect', { x, y, w, h, rectRadius: .15, fill: { color }, shadow: { type: 'outer', color: '14492D', opacity: .18, blur: 10, offset: 3, angle: 90 } })
    const head = (w = 11.7, align = 'left') => put(s.title, .8, .6, w, 1.3, 34, { bold, align, valign: 'middle' })
    const cards = arrows => s.points.forEach((p, i) => {
      const gap = arrows ? .5 : .3, w = (11.7 - gap * (n - 1)) / n, x = .8 + i * (w + gap)
      box(x, 2.3, w, 3.3)
      put(p.label, x + .25, 2.55, w - .5, .6, 17, { bold, color: green })
      put(p.text, x + .25, p.label ? 3.2 : 2.6, w - .5, p.who ? 2.1 : 2.2, 18)
      put(p.who, x + .25, 5, w - .5, .4, 13, { bold, color: green })
      if (arrows && i < n - 1) page.addShape('line', { x: x + w + .05, y: 3.95, w: .4, h: 0, line: { color: green, width: 2.5, endArrowType: 'triangle' } })
    })
    const image = (svg, x, y, w, h) => picture(uri(svg), w * 200, h * 200).then(data => page.addImage({ data, x, y, w, h }))
    await {
      cover() { page.addImage({ data: forest, x: 6.65, y: 0, w: 6.68, h: 7.5 }); put(s.title, .8, 1.6, 6.2, 3.4, 46, { bold, valign: 'middle' }); put(s.points[0].text, .8, 5.2, 5.6, .8, 18) },
      thanks() {
        put(s.title, .8, 1, 11.7, 1.2, 50, { bold, align: 'center' }); put(s.text, .8, 2.3, 11.7, .6, 22, { align: 'center' })
        s.points.forEach((p, i) => { const x = 6.67 + (i - n / 2) * 2.4; page.addText(p.text[0], { shape: 'ellipse', x: x + .6, y: 3.4, w: 1.2, h: 1.2, fill: { color: green }, color: white, fontSize: 30, bold, align: 'center', fontFace: 'Arial' }); put(p.text, x, 4.75, 2.4, .6, 14, { align: 'center' }) })
      },
      async cards() { head(s.group ? 9.8 : 11.7); cards(); if (s.group) await image(ring(deck.groups, deck.groups.indexOf(s.group), false), 11.1, .5, 1.4, 1.4) },
      gap() {
        head(11.7, 'center')
        const side = (list, title, x, color, text) => { box(x, 2.2, 4.1, 3.7, color); put(title, x + .3, 2.45, 3.5, .5, 17, { bold, color: text }); put(list.map(p => p.text).join('\n\n'), x + .3, 3, 3.5, 2.7, 16, { color: text }) }
        side(s.points, 'Today', .8, white, dark); side(s.after, 'What it could look like', 8.4, green, white)
        put(s.number || 'to', 5, 3.2, 3.3, 1.5, 44, { bold, align: 'center', valign: 'middle', color: green })
      },
      list() {
        put(s.title, .8, 1.2, 3.8, 3, 38, { bold }); box(5, .9, 7.5, 5.3)
        s.points.forEach((p, i) => { const h = 4.7 / n, y = 1.2 + i * h; page.addText(String(i + 1), { shape: 'ellipse', x: 5.35, y: y + h / 2 - .28, w: .56, h: .56, fill: { color: green }, color: white, fontSize: 16, bold, align: 'center', margin: 0, fontFace: 'Arial' }); put(p.text, 6.2, y, 6, h, 19, { valign: 'middle' }) })
      },
      async ring() {
        put(s.title, .8, .9, 5.2, 1.7, 34, { bold })
        s.points.forEach((p, i) => { const y = 2.8 + i * 3.2 / n; put(p.label, .8, y, 5, .35, 16, { bold, color: green }); put(p.text, .8, y + .35, 5, .4, 15) })
        await image(ring(deck.groups), 6.1, .9, 6.8, 5.1)
      },
      story() {
        put(s.title, .8, .7, 7.2, 1.8, 32, { bold }); const h = 3.2 / n
        s.points.forEach((p, i) => { box(.8, 2.8 + i * h, 7.2, h - .2); put(p.text, 1.1, 2.8 + i * h, 6.6, h - .2, 18, { valign: 'middle' }) })
        box(8.5, .9, 4, 5.1, green); put(s.number, 8.7, 2, 3.6, 1.8, 60, { bold, color: white, align: 'center', valign: 'middle' }); put('from a real customer', 8.7, 4, 3.6, .5, 16, { color: white, align: 'center' })
      },
      steps() { head(); cards(true) },
      ask() { put(s.title, .8, 1.2, 11.7, .7, 24, { bold, color: 'B5DCC5', accent: 'B5DCC5' }); put(s.points[0].text, .8, 2.2, 11.7, 3.5, 54, { bold, color: white, accent: white }) }
    }[s.layout]()
    page.addNotes([`WHAT TO LAND\n${s.land}`, `HOW TO SAY IT\n${s.say}`, ...s.qa.map(q => `${q.who.toUpperCase()} MAY ASK: ${q.q}\nHow to answer: ${q.a}${q.proof ? `\nUse this: ${q.proof}` : ''}\nAvoid: ${q.avoid}`)].join('\n\n'))
  }
  return pptx.writeFile({ fileName: `${deck.name} deck.pptx` })
}
