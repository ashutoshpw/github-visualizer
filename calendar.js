import { load } from 'cheerio'

export function parseCalendar(html) {
  const $ = load(html)
  const counts = new Map()
  $('tool-tip[for]').each((_, tip) => {
    const match = $(tip)
      .text()
      .trim()
      .match(/^(No|[\d,]+) contributions? on /i)
    if (match)
      counts.set(
        tip.attribs.for,
        match[1] === 'No' ? 0 : Number(match[1].replaceAll(',', '')),
      )
  })
  const days = $('td[data-date]')
    .toArray()
    .map(({ attribs: a }) => ({
      date: a['data-date'],
      count: counts.get(a.id),
      level: Number(a['data-level']),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
  if (
    !days.length ||
    days.some(
      (d, i) =>
        !Number.isInteger(d.count) ||
        ![0, 1, 2, 3, 4].includes(d.level) ||
        !Number.isFinite(Date.parse(d.date)) ||
        (i && Date.parse(d.date) - Date.parse(days[i - 1].date) !== 86400000),
    )
  )
    throw Error('Incomplete GitHub calendar')
  return days
}

const cache = new Map()
export async function calendar(user, year) {
  const key = user.toLowerCase() + '/' + year
  const cached = cache.get(key)
  if (cached?.expires > Date.now()) return cached.days
  const url = new URL('https://github.com/users/' + user + '/contributions')
  if (year)
    url.search = new URLSearchParams({
      from: year + '-01-01',
      to: year + '-12-31',
    })
  const response = await fetch(url, {
    headers: { 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(10000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw Error('GitHub returned ' + response.status)
  const today = new Date().toISOString().slice(0, 10)
  const days = parseCalendar(await response.text()).filter(
    (day) => day.date <= today,
  )
  if (!days.length) throw Error('No elapsed calendar days')
  if (cache.size >= 300) cache.delete(cache.keys().next().value)
  cache.set(key, { days, expires: Date.now() + 300000 })
  return days
}
