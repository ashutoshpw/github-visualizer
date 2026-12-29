const html = await Bun.file('public/index.html').text()
for (const [, name] of html.matchAll(/data-icon="([a-z0-9-]+)"/g)) {
  await Bun.write(
    'public/icons/' + name + '.svg',
    Bun.file('node_modules/lucide-static/icons/' + name + '.svg'),
  )
}
await Bun.write(
  'public/font.woff2',
  Bun.file(
    'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  ),
)
