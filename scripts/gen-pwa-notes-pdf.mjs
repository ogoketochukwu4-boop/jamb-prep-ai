import { mkdirSync, writeFileSync } from 'node:fs'

const lines = [
  'PWA documentation — JAMB 300 app',
  '',
  'How the app was made into a PWA:',
  '- Added /manifest.webmanifest with name, short_name, start_url, scope, display: standalone, and 192x192/512x512 icons.',
  '- Added PWA meta/link tags to index.html: manifest link, mobile-web-app-capable, apple-mobile-web-app-capable, apple touch icon, and app title.',
  '- Generated PNG icons with scripts/generate-pwa-icons.mjs using a built-in dependency-free PNG encoder.',
  '- Added public/sw.js, registered from src/main.jsx in production builds.',
  '- Service worker caches the app shell during install, cleans old caches during activate, and lazily caches same-origin assets as they are requested. Navigations fall back to the cached index.html.',
  '- Added npm scripts pwa:icons and pwa:check plus scripts/smoke-pwa.mjs.',
  '',
  'Validation: production build passed, PWA smoke checks passed, Learn smoke checks passed, and the question bank remains valid.',
]

const escapeText = (text) => text
  .replaceAll('\\', '\\\\')
  .replaceAll('(', '\\(')
  .replaceAll(')', '\\)')

const content = [
  'BT /F1 12 Tf 40 760 Td 18 TL',
  ...lines.map((line) => `(${escapeText(line)}) Tj`),
  'ET',
].join('\n')

const objects = [
  '',
  `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj`,
  `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj`,
  `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj`,
  `4 0 obj\n<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream\nendobj`,
  `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj`,
]

let pdf = '%PDF-1.4\n'
const offsets = new Map()
for (let i = 1; i < objects.length; i++) {
  offsets.set(i, pdf.length)
  pdf += objects[i] + '\n'
}
const xrefOffset = pdf.length
pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
for (let i = 1; i < objects.length; i++) {
  pdf += `${String(offsets.get(i)).padStart(10, '0')} 00000 n \n`
}
pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`

const outDir = '/data/data/com.termux/files/home/pdf'
mkdirSync(outDir, { recursive: true })
writeFileSync(`${outDir}/pwa-notes.pdf`, pdf)
console.log(`Created ${outDir}/pwa-notes.pdf`)
