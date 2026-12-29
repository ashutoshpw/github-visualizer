import handler from './api/calendar.js'

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(Bun.env.PORT || 4217),
  async fetch(request) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/calendar' || pathname === '/api/calendar.svg')
      return handler.fetch(request)
    const file = pathname === '/' ? '/index.html' : pathname
    if (/^\/(icons\/)?[a-z0-9-]+\.(js|html|css|svg|woff2|md|txt)$/.test(file)) {
      const asset = Bun.file('public' + file)
      if (await asset.exists()) return new Response(asset)
    }
    return new Response('Missing file', { status: 404 })
  },
})
console.log('Commit Atlas running at ' + server.url)
