// Smoke test: renders the Learn screen's real render path in Node (no browser).
// Catches render-time crashes and deep-link subject mismatches.
// Run: node scripts/smoke-learn.mjs
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import React from 'react'
import { renderToString } from 'react-dom/server'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

let failures = 0

try {
  const { StoreProvider } = await server.ssrLoadModule('/src/state/useStore.jsx')
  const { default: TopicLearningCentre } = await server.ssrLoadModule(
    '/src/screens/TopicLearningCentre.jsx',
  )

  const render = (props) =>
    renderToString(
      React.createElement(
        StoreProvider,
        null,
        React.createElement(TopicLearningCentre, { onOpenAccount: () => {}, ...props }),
      ),
    )

  const cases = [
    { label: 'default open (no deep link)', props: {} },
    { label: 'deep link E12 (english)', props: { initialTopicId: 'E12' }, expectSubject: 'Use of English' },
    { label: 'deep link M2 (maths)', props: { initialTopicId: 'M2' }, expectSubject: 'Mathematics' },
    { label: 'deep link P3 (physics)', props: { initialTopicId: 'P3' }, expectSubject: 'Physics' },
    { label: 'unknown topic id falls back', props: { initialTopicId: 'NOPE' } },
  ]

  for (const { label, props, expectSubject } of cases) {
    try {
      const html = render(props).replace(/<!--[\s\S]*?-->/g, '')
      // The screen header has been renamed once already; accept either label so
      // this smoke test fails on real render crashes, not on copy changes.
      const headerLabels = ['Lessons &amp; worked examples', 'AI Topic Learning Centre']
      if (!headerLabels.some((label) => html.includes(label))) {
        throw new Error('screen header missing')
      }
      if (expectSubject) {
        // Hero badge sits right before the topic id; sidebar header lists its topics.
        const topicId = props.initialTopicId
        const badgeOk = new RegExp(
          `>${expectSubject}</span><span class="text-xs font-mono[^>]*>${topicId}<`,
        ).test(html)
        const sidebarOk = html.includes(`${expectSubject} Topics`)
        if (!badgeOk || !sidebarOk) {
          throw new Error(
            `subject mismatch for deep link: badge=${badgeOk} sidebar=${sidebarOk} (expected ${expectSubject})`,
          )
        }
      }
      console.log(`PASS  ${label}`)
    } catch (error) {
      failures++
      console.log(`FAIL  ${label}: ${error.message}`)
    }
  }
} finally {
  await server.close()
}

process.exit(failures ? 1 : 0)
