import { weekday } from './stats.js'

export const colors = ['#29363e', '#196847', '#21a264', '#41d985', '#95ffc1']
const canvas = document.querySelector('canvas'),
  ctx = canvas.getContext('2d')
const log = document.querySelector('#log'),
  flat = document.querySelector('#flat')
let days = [],
  angle,
  elevation,
  drag,
  targets = []
function reset() {
  angle = 0.45
  elevation = 0.52
  for (const button of [log, flat]) button.ariaPressed = 'false'
  draw()
}
function draw() {
  if (!days.length) return
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    r = devicePixelRatio
  canvas.width = w * r
  canvas.height = h * r
  ctx.scale(r, r)
  const c = Math.cos(angle),
    s = Math.sin(angle),
    v = Math.sin(elevation)
  const scale = log.ariaPressed === 'true' ? Math.log1p : Math.sqrt
  const peak = Math.max(1, ...days.map((d) => d.count))
  const offset = weekday(days[0])
  const blocks = days
    .map((day, i) => {
      const x = Math.floor((i + offset) / 7),
        y = weekday(day)
      const height =
        flat.ariaPressed === 'true'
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
  targets = []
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
    const path = new Path2D()
    function face(vertices, shade) {
      const shape = new Path2D()
      for (const p of vertices) shape.lineTo(...p)
      shape.closePath()
      path.addPath(shape)
      ctx.fillStyle = colors[b.day.level]
      ctx.fill(shape)
      ctx.fillStyle = 'rgba(0,12,17,' + shade + ')'
      ctx.fill(shape)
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
    targets.push({ day: b.day, path })
  }
  ctx.resetTransform()
}
export function terrain(data, tooltip) {
  days = data
  reset()
  canvas.onpointermove = (e) => {
    if (drag) {
      angle += (e.clientX - drag.x) * 0.009
      elevation = Math.min(
        1.56,
        Math.max(0.15, elevation + (e.clientY - drag.y) * 0.007),
      )
      drag = { x: e.clientX, y: e.clientY }
      draw()
    } else {
      const hit = targets.findLast((t) =>
        ctx.isPointInPath(t.path, e.offsetX, e.offsetY),
      )
      tooltip(e, hit?.day)
    }
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY }
    tooltip(e)
  }
  canvas.onlostpointercapture = () => (drag = null)
  canvas.onpointerleave = (e) => tooltip(e)
}
canvas.onkeydown = (e) => {
  if (!e.key.startsWith('Arrow')) return
  e.preventDefault()
  angle += e.key === 'ArrowRight' ? 0.1 : e.key === 'ArrowLeft' ? -0.1 : 0
  elevation = Math.max(
    0.15,
    Math.min(
      1.56,
      elevation +
        (e.key === 'ArrowUp' ? 0.08 : e.key === 'ArrowDown' ? -0.08 : 0),
    ),
  )
  draw()
}
for (const button of [log, flat])
  button.onclick = () => {
    button.ariaPressed = String(button.ariaPressed !== 'true')
    if (button === log) flat.ariaPressed = 'false'
    draw()
  }
document.querySelector('#reset').onclick = reset
new ResizeObserver(draw).observe(canvas)
