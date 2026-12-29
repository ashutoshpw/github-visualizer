# Commit Atlas

Run `npm ci` and `npm start` with Node.js 22.19+ or 24+. Open http://127.0.0.1:4217. Set PORT to use another port. Run `npm test` for parser and stats tests.

The default profile is ashutoshpw. Search for a GitHub username or use a link like `/?user=octocat&year=2025`. Omit the year for GitHub's rolling calendar. Drag or use arrow keys to rotate. Heights use square roots by default. Log scale uses log(1 + count). Flatten removes height while retaining GitHub's activity levels.

The server reads the public GitHub contribution calendar and caches each result for five minutes. It depends on GitHub's HTML structure and availability. Only public calendar counts are visible, including anonymized activity if the profile exposes it. Weeks start Sunday. Streaks count consecutive nonzero days within the displayed dates, including the final day for the current streak. Dates after today in UTC are excluded.
