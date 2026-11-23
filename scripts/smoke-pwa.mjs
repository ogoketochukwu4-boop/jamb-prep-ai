// Smoke checks for the PWA entry points and manifest.
// Run after build: npm run pwa:check
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

const requiredDist = [
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'sw.js',
]

const missingDist = requiredDist.filter((file) => !existsSync(resolve(dist, file)))
if (missingDist.length) {
  console.error(`Missing dist PWA files: ${missingDist.join(', ')}`)
  process.exit(1)
}

const indexHtml = readFileSync(resolve(dist, 'index.html'), 'utf8')
const indexChecks = [
  'rel="manifest" href="/manifest.webmanifest"',
  'href="/icons/icon-192.png"',
  'href="/icons/apple-touch-icon.png"',
  'name="mobile-web-app-capable" content="yes"',
  'name="apple-mobile-web-app-capable" content="yes"',
  'name="apple-mobile-web-app-title" content="JAMB 300"',
]
const missingIndexChecks = indexChecks.filter((check) => !indexHtml.includes(check))
if (missingIndexChecks.length) {
  console.error(`Missing index.html PWA meta/link checks: ${missingIndexChecks.join(', ')}`)
  process.exit(1)
}

const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.webmanifest'), 'utf8'))
const manifestChecks = [
  ['id', '/'],
  ['name', 'JAMB 300 — AI Prep'],
  ['short_name', 'JAMB 300'],
  ['start_url', '/'],
  ['scope', '/'],
  ['display', 'standalone'],
]
for (const [key, expected] of manifestChecks) {
  if (manifest[key] !== expected) {
    console.error(`Manifest ${key} should be ${JSON.stringify(expected)}, got ${JSON.stringify(manifest[key])}`)
    process.exit(1)
  }
}

const iconSizes = manifest.icons.map((icon) => icon.sizes).sort()
const expectedIconSizes = ['192x192', '512x512']
if (iconSizes.join(',') !== expectedIconSizes.join(',')) {
  console.error(`Manifest icon sizes should be ${expectedIconSizes.join(', ')}, got ${iconSizes.join(', ')}`)
  process.exit(1)
}

const serviceWorker = readFileSync(resolve(dist, 'sw.js'), 'utf8')
const serviceWorkerChecks = ['self.addEventListener(\'install\'', 'self.addEventListener(\'activate\'', 'self.addEventListener(\'fetch\'', "'/index.html'", "cache.put(request, networkResponse.clone())"]
const missingSwChecks = serviceWorkerChecks.filter((check) => !serviceWorker.includes(check))
if (missingSwChecks.length) {
  console.error(`Missing service-worker checks: ${missingSwChecks.join(', ')}`)
  process.exit(1)
}

const registration = readFileSync(resolve(root, 'src/main.jsx'), 'utf8')
if (!registration.includes("navigator.serviceWorker.register('/sw.js')")) {
  console.error('src/main.jsx is missing service worker registration')
  process.exit(1)
}

console.log('PWA smoke checks passed:')
console.log(`- dist files: ${requiredDist.length}`)
console.log('- manifest and icon meta')
console.log('- standalone install metadata')
console.log('- service worker install/activate/fetch handling')
console.log('- src/main.jsx registration')
