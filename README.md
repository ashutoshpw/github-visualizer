# Commit Atlas

Explore a public GitHub contribution calendar in 3D. Search for a username, pick a year or the rolling calendar, and choose a color. Drag or use arrow keys to rotate. Log scale boosts quieter days and Flatten shows the calendar at a uniform height.

![Example contribution card for ashutoshpw in violet](docs/ashutoshpw.svg)

## Add it to your GitHub profile

1. Import this repository into Vercel from the repository root. The included `vercel.json` builds the static assets and Vercel serves the Node function at `/api/calendar`. No API key is required.
2. Open the public production URL, select a profile and theme, and click **Copy Markdown**.
3. Paste the result into the profile repository's README. GitHub displays the SVG and clicking it opens the interactive dashboard. The card uses the default camera and square-root scale. GitHub's image cache may delay updates.

To write the link by hand, replace both occurrences of `YOUR-DOMAIN` below with the deployment hostname.

```markdown
[![ashutoshpw GitHub contributions](https://YOUR-DOMAIN/api/calendar?user=ashutoshpw&theme=violet&format=svg)](https://YOUR-DOMAIN/?user=ashutoshpw&theme=violet)
```

Choose `emerald`, `ocean`, `violet`, `rose`, `amber`, or `ice`. Add `&year=2025` to both URLs for a specific year. The example image in this repository is a fixed snapshot.

## Local development

Run `npm ci` and `npm start` with Node.js 22.19+ or 24+. Open http://127.0.0.1:4217. Set PORT to use another port. Run `npm test` for parser, statistics and SVG tests, and `npm run build` to copy production fonts and icons.

The server reads GitHub's public contribution calendar HTML and caches results for five minutes in memory. The CDN can cache responses for another 15 minutes. Only public calendar counts are visible, including anonymized activity if the profile exposes it. Weeks start Sunday. Streaks count consecutive nonzero days within the displayed dates. The ending streak includes the final displayed day. Dates after today in UTC are excluded.
