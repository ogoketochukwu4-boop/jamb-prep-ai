// Generates deterministic, exam-oriented learning-resource links for every
// JAMB syllabus topic, and writes src/data/resourceLinks.js.
//
// This is layer B of the two-layer resource model:
//   Layer A: curated links (lessonsData.js + the learning_resources table)
//   Layer B: generated platform search links (this script)
//
// The output is static and committed, so the topic screen always has links to
// render even when the device is offline or Supabase is unreachable.
//
// Run: node scripts/generate-resources.mjs
//      node scripts/generate-resources.mjs --check
//      node scripts/generate-resources.mjs --topic B1

import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FULL_TOPICS } from '../src/data/fullSyllabus.js'
import { ALL_JAMB_SUBJECTS } from '../src/data/jambCatalogue.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outFile = resolve(root, 'src/data/resourceLinks.js')

const SUBJECT_NAMES = Object.fromEntries(ALL_JAMB_SUBJECTS.map((s) => [s.id, s.name]))

// Every URL pattern below was checked live and returned HTTP 200 on 26 Nov 2026.
// `query` builds the search term; `build` URL-encodes it into the platform path.
const PLATFORMS = {
  youtube: {
    label: 'YouTube',
    type: 'youtube',
    source: 'YouTube search',
    query: (topic, subject) => `${cleanTitle(topic.title)} ${subject} JAMB`,
    build: (q) => `https://www.youtube.com/results?search_query=${q}`,
  },
  khan: {
    label: 'Khan Academy',
    type: 'article',
    source: 'Khan Academy search',
    query: (topic, subject) => `${cleanTitle(topic.title)} ${subject}`,
    build: (q) => `https://www.khanacademy.org/search?page_search_query=${q}`,
  },
  phet: {
    label: 'PhET',
    type: 'interactive_simulation',
    source: 'PhET Interactive Simulations',
    query: (topic) => cleanTitle(topic.title),
    build: (q) => `https://phet.colorado.edu/en/search?q=${q}`,
  },
  openstax: {
    label: 'OpenStax',
    type: 'textbook_reference',
    source: 'OpenStax textbooks',
    query: (topic, subject) => `${cleanTitle(topic.title)} ${subject}`,
    build: (q) => `https://openstax.org/search?q=${q}`,
  },
  bbc: {
    label: 'BBC Bitesize',
    type: 'article',
    source: 'BBC Bitesize search',
    query: (topic, subject) => `${cleanTitle(topic.title)} ${subject}`,
    build: (q) => `https://www.bbc.co.uk/bitesize/search?q=${q}`,
  },
  wikipedia: {
    label: 'Wikipedia',
    type: 'article',
    source: 'Wikipedia search',
    query: (topic, subject) => `${cleanTitle(topic.title)} ${subject}`,
    build: (q) => `https://en.wikipedia.org/w/index.php?search=${q}`,
  },
  geogebra: {
    label: 'GeoGebra',
    type: 'interactive_simulation',
    source: 'GeoGebra search',
    query: (topic) => cleanTitle(topic.title),
    build: (q) => `https://www.geogebra.org/search/${q}`,
  },
  poetry: {
    label: 'Poetry Foundation',
    type: 'article',
    source: 'Poetry Foundation search',
    query: (topic) => cleanTitle(topic.title),
    build: (q) => `https://www.poetryfoundation.org/search?query=${q}`,
  },
  ck12: {
    label: 'CK-12',
    type: 'interactive_simulation',
    source: 'CK-12 search',
    query: (topic, subject) => `${cleanTitle(topic.title)} ${subject}`,
    build: (q) => `https://www.ck12.org/search/?q=${q}`,
  },
  mathworld: {
    label: 'Wolfram MathWorld',
    type: 'article',
    source: 'Wolfram MathWorld search',
    query: (topic) => cleanTitle(topic.title),
    build: (q) => `https://mathworld.wolfram.com/search/?query=${q}`,
  },
  examsolutions: {
    label: 'ExamSolutions',
    type: 'textbook_reference',
    source: 'ExamSolutions search',
    query: (topic) => cleanTitle(topic.title),
    build: (q) => `https://www.examsolutions.net/?s=${q}`,
  },
}

// Order matters: the first six platforms are the ones a student sees.
const SUBJECT_PLATFORMS = {
  maths: ['youtube', 'khan', 'geogebra', 'openstax', 'mathworld', 'examsolutions'],
  physics: ['youtube', 'khan', 'phet', 'openstax', 'ck12', 'bbc'],
  chemistry: ['youtube', 'khan', 'phet', 'openstax', 'ck12', 'bbc'],
  biology: ['youtube', 'khan', 'phet', 'openstax', 'ck12', 'bbc'],
  english: ['youtube', 'khan', 'bbc', 'wikipedia'],
  economics: ['youtube', 'khan', 'bbc', 'openstax', 'wikipedia'],
  government: ['youtube', 'khan', 'bbc', 'wikipedia'],
  computer: ['youtube', 'khan', 'bbc', 'ck12', 'wikipedia'],
}
const DEFAULT_PLATFORMS = ['youtube', 'khan', 'bbc', 'wikipedia']

const MAX_LINKS_PER_TOPIC = 6
const MIN_LINKS_PER_TOPIC = 4

// Hosts a generated link may point at. Also used by --check.
export const ALLOWED_HOSTS = [
  'youtube.com',
  'youtu.be',
  'khanacademy.org',
  'phet.colorado.edu',
  'openstax.org',
  'bbc.co.uk',
  'bbc.com',
  'wikipedia.org',
  'geogebra.org',
  'poetryfoundation.org',
  'ck12.org',
  'wolfram.com',
  'examsolutions.net',
]

function cleanTitle(title) {
  return title
    .replace(/\u2014|\u2013/g, ' ')
    .replace(/[()]/g, ' ')
    .replace(/[^\p{L}\p{N}\s&+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function encodeQuery(value) {
  return encodeURIComponent(value)
}

function isAllowedHost(url) {
  try {
    const { hostname } = new URL(url)
    return ALLOWED_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}

function buildLinks(topic) {
  const subject = SUBJECT_NAMES[topic.subjectId] || topic.subjectId
  const platformIds = SUBJECT_PLATFORMS[topic.subjectId] || DEFAULT_PLATFORMS
  const seen = new Set()
  const links = []

  for (const id of platformIds) {
    const platform = PLATFORMS[id]
    if (!platform) continue
    const url = platform.build(encodeQuery(platform.query(topic, subject)))
    if (seen.has(url)) continue
    seen.add(url)
    links.push({
      title: `${platform.label} \u00b7 ${topic.title}`,
      url,
      type: platform.type,
      provider: platform.label,
      source: platform.source,
      layer: 'generated',
    })
    if (links.length >= MAX_LINKS_PER_TOPIC) break
  }

  return links
}

function buildResourceLinks() {
  const links = {}
  for (const topic of FULL_TOPICS) {
    links[topic.id] = buildLinks(topic)
  }
  return links
}

function renderModule(links) {
  const topicCount = Object.keys(links).length
  const linkCount = Object.values(links).reduce((sum, rows) => sum + rows.length, 0)
  return `// AUTO-GENERATED by scripts/generate-resources.mjs \u2014 do not edit by hand.
// Regenerate: npm run resources:generate
//
// Layer B of the two-layer learning-resource model. Layer A (curated links)
// lives in lessonsData.js and the public.learning_resources table.
//
// ${topicCount} topics \u00b7 ${linkCount} links \u00b7 deterministic output

export const RESOURCE_LINKS = ${JSON.stringify(links, null, 2)}

export const RESOURCE_LINK_META = {
  topicCount: ${topicCount},
  linkCount: ${linkCount},
}
`
}

function validate(links) {
  const problems = []
  const seenUrls = new Map()

  for (const topic of FULL_TOPICS) {
    const rows = links[topic.id] || []
    if (rows.length < MIN_LINKS_PER_TOPIC) {
      problems.push(`${topic.id}: only ${rows.length} link(s)`)
    }
    for (const row of rows) {
      if (!row.url.startsWith('https://')) {
        problems.push(`${topic.id}: not https \u2014 ${row.url}`)
      }
      if (!isAllowedHost(row.url)) {
        problems.push(`${topic.id}: host not allowlisted \u2014 ${row.url}`)
      }
      const key = row.url
      if (seenUrls.has(key)) {
        problems.push(`${topic.id}: duplicate of ${seenUrls.get(key)} \u2014 ${key}`)
      } else {
        seenUrls.set(key, topic.id)
      }
    }
  }

  return problems
}

function main() {
  const args = process.argv.slice(2)
  const links = buildResourceLinks()

  if (args.includes('--topic')) {
    const index = args.indexOf('--topic')
    const topicId = args[index + 1]
    if (!topicId || !links[topicId]) {
      console.error(`Unknown topic id: ${topicId || '(missing)'}`)
      process.exit(1)
    }
    console.log(JSON.stringify(links[topicId], null, 2))
    return
  }

  const problems = validate(links)

  if (args.includes('--check')) {
    if (problems.length) {
      console.error(`Resource check failed with ${problems.length} problem(s):`)
      for (const problem of problems) console.error(`  - ${problem}`)
      process.exit(1)
    }
    const total = Object.values(links).reduce((sum, rows) => sum + rows.length, 0)
    console.log(`Resource check passed: ${FULL_TOPICS.length} topics, ${total} links.`)
    return
  }

  if (problems.length) {
    console.error(`Refusing to write with ${problems.length} problem(s):`)
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
  }

  writeFileSync(outFile, renderModule(links))

  const total = Object.values(links).reduce((sum, rows) => sum + rows.length, 0)
  console.log(`Wrote ${outFile}`)
  console.log(`${FULL_TOPICS.length} topics, ${total} links.`)
}

const isMain =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) main()
