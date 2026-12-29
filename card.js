import { project } from './public/projection.js'
import { stats } from './public/stats.js'
import { themes, themeName } from './public/themes.js'

export function card(user, days, theme) {
  const palette = themes[themeName(theme)]
  const { total, best, current, longest } = stats(days)
  const paths = []
  for (const { day, faces } of project(days, 960, 356)) {
    for (const { vertices, shade } of faces) {
      const color = palette[day.level]
        .slice(1)
        .match(/../g)
        .map((hex, i) =>
          Math.round(parseInt(hex, 16) * (1 - shade) + [0, 12, 17][i] * shade),
        )
      const points = vertices
        .map((pair) => pair.map((n) => n.toFixed(1)).join(','))
        .join(' ')
      paths.push(`<polygon fill="rgb(${color})" points="${points}"/>`)
    }
  }
  const metrics = [
    ['Contributions', total],
    ['Best day', best.count],
    ['Ending streak', current],
    ['Longest streak', longest],
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="500" viewBox="0 0 960 500" font-family="Arial,sans-serif">
  <title>@${user} · ${total} GitHub contributions</title>
  <rect width="960" height="500" rx="18" fill="#10171e"/>
  <text x="32" y="40" fill="#f3f6fa" font-size="23" font-weight="bold">@${user}</text>
  <text x="928" y="39" text-anchor="end" fill="#acbac7" font-size="17">${days[0].date} – ${days.at(-1).date}</text>
  <g transform="translate(0 50)">${paths.join('')}</g>
  <path stroke="#303b44" d="M0 407H960"/>
  ${metrics
    .map(
      ([label, value], i) => `<g transform="translate(${32 + i * 232} 442)">
  <text font-size="17" fill="#bac6cf">${label}</text>
  <text y="33" font-weight="bold" font-size="25" fill="${palette[3]}">${value.toLocaleString('en-US')}${i > 1 ? (value === 1 ? ' day' : ' days') : ''}</text></g>`,
    )
    .join('')}
  </svg>`
}
