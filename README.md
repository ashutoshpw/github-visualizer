# Commit Atlas

Explore a public GitHub contribution calendar in 3D. Search for a username, pick a year or the rolling calendar, and choose a color. Drag or use arrow keys to rotate. Log scale boosts quieter days and Flatten shows the calendar at a uniform height.

![Example contribution card for ashutoshpw in violet](docs/ashutoshpw.svg)

## Add it to your GitHub profile

1. Open [Commit Atlas](https://commit-atlas.ashutosh.pw/).
2. Select a profile and theme and click **Copy Markdown**.
3. Paste the result into the profile repository's README. GitHub displays the SVG and clicking it opens the interactive dashboard. The card uses the default camera and square-root scale. GitHub's image cache may delay updates.

For example, this embeds the rolling calendar for ashutoshpw.

```markdown
[![ashutoshpw GitHub contributions](https://commit-atlas.ashutosh.pw/api/calendar.svg?user=ashutoshpw&theme=violet)](https://commit-atlas.ashutosh.pw/?user=ashutoshpw&theme=violet)
```

Choose `emerald`, `ocean`, `violet`, `rose`, `amber`, or `ice`. Add `&year=2025` to both URLs for a specific year. The example image in this repository is a fixed snapshot.

## Agent resources

See the [service overview](https://commit-atlas.ashutosh.pw/llms.txt) and [agent skill](https://commit-atlas.ashutosh.pw/skill.md) for API and embed examples.

## Local development

With Bun 1.4.3, run `bun install --frozen-lockfile` and `bun start`. Open http://127.0.0.1:4217. Set PORT to use another port. Run `bun test` for the test suite and `bun run build` to copy production fonts and icons.

The server reads GitHub's public contribution calendar HTML and reuses the upstream data for five minutes in memory. Only public calendar counts are visible, including anonymized activity if the profile exposes it. Weeks start Sunday. Streaks count consecutive nonzero days within the displayed dates. The ending streak includes the final displayed day. Dates after today in UTC are excluded.


## Production deployment

Pushes to main and manual runs on main use W3Dev/vercel-deploy to test and deploy to the github-visualizer project in akx-open. The workflow reads VERCEL_TOKEN from GitHub Actions repository secrets. Forks should replace the team and project IDs and configure their own secret.

## Cloudflare caching

Successful JSON and SVG responses set a one-hour TTL for browsers, Vercel and Cloudflare. Errors use `no-store`. The SVG path uses a [cacheable file extension](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/). Legacy links with `?format=svg` still work.

When enabling the proxy, add a [Cache Rule](https://developers.cloudflare.com/cache/how-to/cache-rules/create-dashboard/) for the extensionless endpoint so Cloudflare also caches JSON and legacy embeds.

```text
(http.host eq "commit-atlas.ashutosh.pw" and http.request.uri.path eq "/api/calendar")
```

Choose **Eligible for cache**, respect origin cache headers and keep the full query string in the cache key. The user, year, theme and format must remain distinct. To check the proxy, run the following command twice from the same location and look for `cf-cache-status: HIT` on the second request.

```sh
curl -sS -D - -o /dev/null 'https://commit-atlas.ashutosh.pw/api/calendar?user=ashutoshpw'
```
