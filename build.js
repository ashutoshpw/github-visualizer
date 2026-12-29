import { copyFile, mkdir, readFile } from 'node:fs/promises'
await mkdir('public/icons', { recursive: true })
const html = await readFile('public/index.html', 'utf8')
for (const [, name] of html.matchAll(/data-icon="([a-z0-9-]+)"/g)) {
  await copyFile(
    'node_modules/lucide-static/icons/' + name + '.svg',
    'public/icons/' + name + '.svg',
  )
}
await copyFile(
  'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  'public/font.woff2',
)
