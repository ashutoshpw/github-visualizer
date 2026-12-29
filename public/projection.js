import { weekday } from './stats.js'
export function project(
  days,
  w,
  h,
  { angle = 0.45, elevation = 0.52, log = false, flat = false } = {},
) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    v = Math.sin(elevation)
  const scale = log ? Math.log1p : Math.sqrt
  const peak = Math.max(1, ...days.map((d) => d.count))
  const offset = weekday(days[0])
  const blocks = days
    .map((day, i) => {
      const x = Math.floor((i + offset) / 7),
        y = weekday(day)
      const height = flat
        ? 0
        : (scale(day.count) / scale(peak)) * Math.cos(elevation) * 8
      return { day, x: x * c - y * s, z: x * s + y * c, height: height + 0.23 }
    })
    .sort((a, b) => a.z - b.z)
  const left = Math.min(...blocks.map((b) => b.x)) - 0.72,
    right = Math.max(...blocks.map((b) => b.x)) + 0.72
  const top = Math.min(...blocks.map((b) => b.z * v - b.height)) - 0.72,
    bottom = Math.max(...blocks.map((b) => b.z * v)) + 0.72
  const unit = Math.min(
    (w * 0.93) / (right - left),
    (h - 32) / (bottom - top),
    w / 9,
  )
  const result = []
  for (const b of blocks) {
    const x = w / 2 + (b.x - (left + right) / 2) * unit,
      y = h / 2 - 5 + (b.z * v - (top + bottom) / 2) * unit
    const a = unit * 0.46,
      rise = b.height * unit
    const points = [
      [-a, -a],
      [a, -a],
      [a, a],
      [-a, a],
    ].map(([dx, dy]) => [x + dx * c - dy * s, y + (dx * s + dy * c) * v - rise])

    const faces = []
    function face(vertices, shade) {
      faces.push({ vertices, shade })
    }
    for (let i = 0; i < 4; i++) {
      const p = points[i],
        q = points[(i + 1) % 4]
      if (p[0] > q[0])
        face(
          [p, q, [q[0], q[1] + rise], [p[0], p[1] + rise]],
          i % 2 ? 0.42 : 0.19,
        )
    }
    face(points, 0)

    result.push({ day: b.day, faces })
  }
  return result
}
