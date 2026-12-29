import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import handler from './api/calendar.js'

const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
}
createServer(async (req, res) => {
  function send(status, body, type = 'text/plain') {
    res.writeHead(status, { 'Content-Type': type })
    res.end(body)
  }
  try {
    const { pathname } = new URL(req.url, 'http://localhost')
    if (pathname === '/api/calendar') return handler(req, res)
    let file = 'public' + (pathname === '/' ? '/index.html' : pathname)
    if (pathname === '/font.woff2')
      file =
        'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'
    else if (/^\/icons\/[a-z0-9-]+\.svg$/.test(pathname))
      file = 'node_modules/lucide-static' + pathname
    else if (!/^public\/[a-z]+\.(js|html|css|svg)$/.test(file))
      return send(404, 'Missing file')
    send(
      200,
      await readFile(new URL(file, import.meta.url)),
      types[file.split('.').pop()],
    )
  } catch (error) {
    if (error.code === 'ENOENT') return send(404, 'Missing file')
    console.error(req.url, error)
    send(502, 'Could not serve this file.')
  }
}).listen(Number(process.env.PORT || 4217), '127.0.0.1', () =>
  console.log('Commit Atlas running'),
)
