import test from 'node:test'
import assert from 'node:assert/strict'
import { stats } from './public/stats.js'
import { parseCalendar } from './calendar.js'

const cell = (
  id,
  count,
) => `<table><td data-date="2026-01-0${id}" data-level="1" id="d${id}"></td></table>
<tool-tip for="d${id}">${count} contributions on January</tool-tip>`
test('sorts GitHub rows by date and reads thousands and empty days', () => {
  assert.deepEqual(
    parseCalendar(cell(2, 'No') + cell(1, '1,375')).map((d) => d.count),
    [1375, 0],
  )
})
test('rejects gaps and unrecognized counts', () => {
  assert.throws(() => parseCalendar(cell(1, 1) + cell(3, 2)))
  assert.throws(() => parseCalendar(cell(1, 'unknown')))
})
test('Sunday starts a new week and zero breaks streaks', () => {
  const days = [2, 4, 0, 1].map((count, i) => ({
    count,
    date: '2026-01-0' + (i + 1),
  }))
  assert.deepEqual(stats(days), {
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
    assert.ok(svg.includes(colors[3]))
    assert.match(svg, /12 GitHub contributions/)
    assert.match(svg, /<polygon/)
    assert.doesNotMatch(svg, /NaN|Infinity|<script/)
  }
  assert.equal(
    card('octocat', days, 'constructor'),
    card('octocat', days, 'emerald'),
  )
})
