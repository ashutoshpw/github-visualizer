import { calendar } from '../calendar.js'
import { card } from '../card.js'
export default async function handler(req, res) {
  function send(status, body, type = 'text/plain') {
    res.writeHead(status, { 'Content-Type': type })
    res.end(body)
  }
  try {
    const { searchParams } = new URL(req.url, 'http://localhost')
    const user = searchParams.get('user') || '',
      year = searchParams.get('year') || ''
    if (!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(user))
      return send(400, 'Enter a valid GitHub username.')
    if (
      year &&
      (!/^\d{4}$/.test(year) ||
        +year < 2008 ||
        +year > new Date().getUTCFullYear())
    )
      return send(400, 'Invalid year.')
    const days = await calendar(user, year)
    if (!days) return send(404, 'No public calendar found for @' + user + '.')

    res.setHeader(
      'Cache-Control',
      'public, max-age=300, s-maxage=900, stale-while-revalidate=3600',
    )
    if (searchParams.get('format') === 'svg')
      return send(
        200,
        card(user, days, searchParams.get('theme')),
        'image/svg+xml; charset=utf-8',
      )
    return send(200, JSON.stringify(days), 'application/json')
  } catch (error) {
    console.error(req.url, error)
    send(502, 'Could not load the GitHub calendar. Please try again shortly.')
  }
}
