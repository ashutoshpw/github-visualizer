import { project } from './projection.js'
import { themes } from './themes.js'
let colors = themes.emerald
export function recolor(palette) {
  colors = palette
  draw()
}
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

  targets = []
  for (const b of project(days, w, h, {
    angle,
    elevation,
    log: log.ariaPressed === 'true',
    flat: flat.ariaPressed === 'true',
  })) {
    const path = new Path2D()
    for (const { vertices, shade } of b.faces) {
      const shape = new Path2D()
      for (const p of vertices) shape.lineTo(...p)
      shape.closePath()
      path.addPath(shape)
      ctx.fillStyle = colors[b.day.level]
      ctx.fill(shape)
      ctx.fillStyle = 'rgba(0,12,17,' + shade + ')'
      ctx.fill(shape)
    }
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
