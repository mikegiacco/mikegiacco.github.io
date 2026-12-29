const cdn = 'https://cdn.jsdelivr.net/npm/'
const decode = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value }

async function pdf(data) {
  const lib = await import(cdn + 'pdfjs-dist@4.10.38/build/pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc = cdn + 'pdfjs-dist@4.10.38/build/pdf.worker.min.mjs'
  const doc = await lib.getDocument({ data }).promise, pages = []
  for (let i = 1; i <= doc.numPages; i++) {
    const { items } = await (await doc.getPage(i)).getTextContent()
    let y, text = ''
    for (const t of items) {
      const gap = y === undefined ? 0 : Math.abs(t.transform[5] - y)
      text += (gap > (t.height || 10) * 1.6 ? '\n' : gap ? ' ' : '') + t.str
      y = t.transform[5]
    }
    pages.push(text)
  }
  return pages.join('\n')
}

async function office(data) {
  const { unzipSync, strFromU8 } = await import(cdn + 'fflate@0.8.2/esm/browser.js')
  const files = unzipSync(data, { filter: f => /^(word\/document|ppt\/slides\/slide\d+)\.xml$/.test(f.name) })
  return Object.keys(files).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map(k => decode(strFromU8(files[k]).replace(/<\/(w|a):p>|<(w|a):br\/>/g, '\n').replace(/<[^>]+>/g, ''))).join('\n')
}

export async function read(file) {
  const type = file.name.split('.').pop().toLowerCase()
  if (/^(txt|md|csv|vtt|srt)$/.test(type)) return file.text()
  if (!/^(pdf|docx|pptx)$/.test(type)) throw Error('Use a PDF, Word, PowerPoint or text file.')
  const text = await (type === 'pdf' ? pdf : office)(new Uint8Array(await file.arrayBuffer()))
  if (!text.trim()) throw Error('No text found. It may be a scan or a picture.')
  return text
}
