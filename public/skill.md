---
name: commit-atlas
description: Use Commit Atlas to share an interactive GitHub contribution graph, embed a linked SVG in a README, or fetch daily public contribution counts.
---

# Commit Atlas

Use the GitHub username without the leading `@`. No token is required.

For a README, replace all three occurrences of `ashutoshpw` below. Keep the SVG inside the link so clicking the image opens the draggable 3D view.

```markdown
[![ashutoshpw GitHub contributions](https://commit-atlas.ashutosh.pw/api/calendar.svg?user=ashutoshpw&theme=violet)](https://commit-atlas.ashutosh.pw/?user=ashutoshpw&theme=violet)
```

For a standalone interactive graph, share only the outer link. Keep `theme` and `year` consistent across both URLs. Choose `emerald`, `ocean`, `violet`, `rose`, `amber`, or `ice`. Omit `year` for the rolling calendar or append `&year=2025` for a calendar year.

For daily data, GET `https://commit-atlas.ashutosh.pw/api/calendar?user=ashutoshpw`. Sum the `count` fields for total contributions. The `level` field controls color intensity. Results reflect public calendar data and may be cached for an hour.
