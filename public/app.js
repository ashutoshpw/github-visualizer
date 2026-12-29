import { themes, themeName } from './themes.js'
import { stats, weekday } from './stats.js'
import { terrain, recolor } from './terrain.js'
const $ = (s) => document.querySelector(s)
const number = (n) => n.toLocaleString('en-US')
const date = (day, year = false) =>
  new Date(day.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: year ? 'numeric' : undefined,
    timeZone: 'UTC',
  })
const put = (id, value) => ($('#' + id).textContent = value)
const select = $('select'),
  input = $('input'),
  status = $('#status')
const thisYear = new Date().getUTCFullYear()
for (let y = thisYear; y >= 2008; y--) select.add(new Option(y, y))
for (const i of document.querySelectorAll('i'))
  i.style.setProperty('--url', 'url(/icons/' + i.dataset.icon + '.svg)')
let colors, theme, active
for (const [name, palette] of Object.entries(themes)) {
  const button = document.createElement('button')
  button.title = name[0].toUpperCase() + name.slice(1)
  button.ariaLabel = button.title
  button.style.setProperty('--swatch', palette[3])
  button.onclick = () => {
    applyTheme(name)
    localStorage.setItem('theme', name)
    history.replaceState(null, '', '?' + parameters())
  }
  $('#themes').append(button)
}
function parameters() {
  const p = new URLSearchParams({ user: active.user, theme })
  if (active.year) p.set('year', active.year)
  return p
}
function applyTheme(name) {
  theme = themeName(name)
  colors = themes[theme]
  document.documentElement.style.setProperty('--accent', colors[3])
  for (const button of $('#themes').children) {
    button.ariaPressed = String(button.title.toLowerCase() === theme)
  }
  $('#legend span').replaceChildren()
  for (const color of colors) {
    const cell = document.createElement('em')
    cell.style.background = color
    $('#legend span').append(cell)
  }
  recolor(colors)
  if (active)
    for (const [i, cell] of Array.from($('#grid').children)
      .filter((el) => el.tagName === 'EM')
      .entries())
      cell.style.background = colors[active.days[i].level]
}
let copied
$('#copy').onclick = async () => {
  const params = parameters()
  const dashboard = location.origin + '/?' + params
  params.set('format', 'svg')
  const markdown =
    '[![' +
    active.user +
    ' GitHub contributions](' +
    location.origin +
    '/api/calendar?' +
    params +
    ')](' +
    dashboard +
    ')'
  try {
    await navigator.clipboard.writeText(markdown)
    putCopyLabel('Copied!')
    clearTimeout(copied)
    copied = setTimeout(() => putCopyLabel('Copy Markdown'), 1800)
  } catch {
    window.prompt('Copy this Markdown', markdown)
  }
}
function putCopyLabel(text) {
  $('#copy span').textContent = text
}
function tooltip(e, d) {
  const tip = $('#tooltip')
  tip.hidden = !d
  if (!d) return
  tip.textContent =
    number(d.count) +
    ' contribution' +
    (d.count === 1 ? '' : 's') +
    ' · ' +
    date(d, true)
  tip.style.left =
    Math.min(innerWidth - tip.offsetWidth - 6, e.clientX + 10) + 'px'
  tip.style.top = Math.max(5, e.clientY - 39) + 'px'
}
function calendar(days) {
  const grid = $('#grid'),
    offset = weekday(days[0]),
    weeks = Math.max(53, Math.ceil((days.length + offset) / 7))
  grid.replaceChildren()
  grid.style.gridTemplateColumns = '31px repeat(' + weeks + ',1fr)'
  function add(tag, x, y, text = '') {
    const el = document.createElement(tag)
    el.style.gridArea = y + ' / ' + x
    el.textContent = text
    grid.append(el)
    return el
  }
  ;['Mon', 'Wed', 'Fri'].forEach((label, i) => add('span', 1, 3 + i * 2, label))
  let last = -4
  days.forEach((day, i) => {
    const week = Math.floor((i + offset) / 7)
    if (day.date.endsWith('-01') && week - last >= 3 && weeks - week >= 2) {
      add('span', week + 2, 1, date(day).slice(0, 3)).style.width = '0'
      last = week
    }
    const cell = add('em', week + 2, weekday(day) + 2)
    cell.style.background = colors[day.level]
    cell.ariaLabel = date(day, true) + ', ' + day.count + ' contributions'
    cell.onpointermove = (e) => tooltip(e, day)
    cell.onpointerleave = (e) => tooltip(e)
  })
  grid.parentElement.scrollLeft = grid.scrollWidth
}
function render(user, days, year) {
  const { total, week, best, current, longest } = stats(days)
  const last = days.at(-1),
    past = year && +year < thisYear
  put('username', user)
  $('#link').href = 'https://github.com/' + user
  $('#avatar').src = 'https://github.com/' + user + '.png?size=120'
  document.title = user + ' · Commit Atlas'
  put('dates', date(days[0], true) + ' – ' + date(last, true))
  put('total', number(total))
  put('average', (total / days.length).toFixed(2) + ' per day')
  put('week', number(week))
  put('weekLabel', past ? 'Final week' : 'This week')
  put('currentLabel', past ? 'Year-end streak' : 'Current streak')
  const range = (start, end) =>
    start === end ? date(end) : date(start) + ' – ' + date(end)
  put(
    'range',
    range(days.at(-1 - Math.min(days.length - 1, weekday(last))), last),
  )
  put('best', number(best.count))
  put('bestDate', best.count ? date(best, true) : 'No activity')
  let run = 0
  const end = days.findIndex((d) => (run = d.count ? run + 1 : 0) === longest)
  function streak(id, length, index) {
    put(id, number(length))
    const unit = document.createElement('span')
    unit.textContent = length === 1 ? ' day' : ' days'
    $('#' + id).append(unit)
    put(
      id + 'Dates',
      length ? range(days[index - length + 1], days[index]) : 'No streak',
    )
  }
  streak('current', current, days.length - 1)
  streak('longest', longest, end)
  active = { user, year, days }
  $('#dashboard').hidden = false
  calendar(days)
  terrain(days, tooltip)
}
let request
async function load(user, year, save) {
  request?.abort()
  const controller = (request = new AbortController())
  status.hidden = false
  status.textContent = 'Loading contributions…'
  const params = new URLSearchParams({ user })
  if (year) params.set('year', year)
  try {
    const response = await fetch('/api/calendar?' + params, {
      signal: controller.signal,
    })
    if (!response.ok) throw Error(await response.text())
    const days = await response.json()
    render(user, days, year)
    select.value = year
    input.value = ''
    if (save) history.pushState(null, '', '?' + parameters())
    status.hidden = true
  } catch (error) {
    if (controller.signal.aborted) return
    status.textContent = error.message
    select.value = new URLSearchParams(location.search).get('year') || ''
  }
}
function navigate() {
  const p = new URLSearchParams(location.search)
  applyTheme(p.get('theme') || localStorage.getItem('theme'))
  load(p.get('user') || 'ashutoshpw', p.get('year') || '', false)
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  load(input.value.trim().replace(/^@/, ''), select.value, true)
}
select.onchange = () => load($('#username').textContent, select.value, true)
window.onpopstate = navigate
navigate()
