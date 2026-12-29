import { test, expect } from 'bun:test'
import { respond } from './api/calendar.js'
import { stats } from './public/stats.js'
import { parseCalendar } from './calendar.js'

const cell = (
  id,
  count,
) => `<table><td data-date="2026-01-0${id}" data-level="1" id="d${id}"></td></table>
<tool-tip for="d${id}">${count} contributions on January</tool-tip>`
test('sorts GitHub rows by date and reads thousands and empty days', () => {
  expect(
    parseCalendar(cell(2, 'No') + cell(1, '1,375')).map((d) => d.count),
  ).toEqual([1375, 0])
})
test('rejects gaps and unrecognized counts', () => {
  expect(() => parseCalendar(cell(1, 1) + cell(3, 2))).toThrow()
  expect(() => parseCalendar(cell(1, 'unknown'))).toThrow()
})
test('Sunday starts a new week and zero breaks streaks', () => {
  const days = [2, 4, 0, 1].map((count, i) => ({
    count,
    date: '2026-01-0' + (i + 1),
  }))
  expect(stats(days)).toEqual({
    total: 7,
    week: 1,
    best: days[1],
    current: 1,
    longest: 2,
  })
})

import { card } from './card.js'
import { themes } from './public/themes.js'
test('SVG card renders all themes, stats, and safe fallback', () => {
  const days = [{ date: '2026-01-01', level: 4, count: 12 }]
  for (const [name, colors] of Object.entries(themes)) {
    const svg = card('octocat', days, name)
    expect(svg).toContain(colors[3])
    expect(svg).toMatch(/12 GitHub contributions/)
    expect(svg).toMatch(/<polygon/)
    expect(svg).not.toMatch(/NaN|Infinity|<script/)
  }
  expect(card('octocat', days, 'constructor')).toEqual(
    card('octocat', days, 'emerald'),
  )
})

test('successful JSON and SVG responses are cacheable for one hour', async () => {
  const load = async () => [{ date: '2025-01-01', level: 2, count: 7 }]
  for (const [url, type] of [
    ['calendar?user=test', 'application/json'],
    ['calendar.svg?user=test', 'image/svg+xml'],
    ['calendar?user=test&format=svg', 'image/svg+xml'],
  ]) {
    const result = await respond(
      new Request('https://example.org/api/' + url),
      load,
    )
    expect(result.status).toBe(200)
    expect(result.headers.get('content-type')).toContain(type)
    for (const name of [
      'Cache-Control',
      'Cloudflare-CDN-Cache-Control',
      'Vercel-CDN-Cache-Control',
    ])
      expect(result.headers.get(name)).toBe(
        'public, max-age=3600, s-maxage=3600',
      )
  }
})
test('invalid and missing profiles are never cached', async () => {
  for (const [user, status] of [
    ['', 400],
    ['missing', 404],
  ]) {
    const result = await respond(
      new Request('https://example.org/api/calendar.svg?user=' + user),
      async () => null,
    )
    expect(result.status).toBe(status)
    expect(result.headers.get('cache-control')).toBe('no-store')
    expect(result.headers.get('cloudflare-cdn-cache-control')).toBe('no-store')
  }
})
