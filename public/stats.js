export function stats(days) {
  let total = 0,
    longest = 0,
    current = 0,
    best = days[0]
  for (const day of days) {
    total += day.count
    current = day.count ? current + 1 : 0
    longest = Math.max(longest, current)
    if (day.count > best.count) best = day
  }
  return {
    total,
    longest,
    current,
    best,
    week: days
      .slice(-1 - weekday(days.at(-1)))
      .reduce((sum, d) => sum + d.count, 0),
  }
}
export const weekday = (day) => new Date(day.date).getUTCDay()
