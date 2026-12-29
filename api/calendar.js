import { calendar } from '../calendar.js'
import { card } from '../card.js'

function reply(status, body, type = 'text/plain; charset=utf-8') {
  const policy =
    status === 200 ? 'public, max-age=3600, s-maxage=3600' : 'no-store'
  return new Response(body, {
    status,
    headers: {
      'Content-Type': type,
      'Cache-Control': policy,
      'Cloudflare-CDN-Cache-Control': policy,
      'Vercel-CDN-Cache-Control': policy,
    },
  })
}

export async function respond(request, loadCalendar = calendar) {
  try {
    const { pathname, searchParams } = new URL(request.url)
    const user = searchParams.get('user') || ''
    const year = searchParams.get('year') || ''
    if (!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(user))
      return reply(400, 'Enter a valid GitHub username.')
    if (
      year &&
      (!/^\d{4}$/.test(year) ||
        +year < 2008 ||
        +year > new Date().getUTCFullYear())
    )
      return reply(400, 'Invalid year.')
    const days = await loadCalendar(user, year)
    if (!days) return reply(404, 'No public calendar found for @' + user + '.')
    if (
      pathname === '/api/calendar.svg' ||
      searchParams.get('format') === 'svg'
    )
      return reply(
        200,
        card(user, days, searchParams.get('theme')),
        'image/svg+xml; charset=utf-8',
      )
    return reply(200, JSON.stringify(days), 'application/json')
  } catch (error) {
    console.error(request.url, error)
    return reply(
      502,
      'Could not load the GitHub calendar. Please try again shortly.',
    )
  }
}

export default { fetch: (request) => respond(request) }
