# Messenger Security Ranking

A static page that ranks popular messaging apps, with a profile page for each: a radar graph, security features, headquarters and intelligence-alliance context, ownership, platforms, servers and track record. No build step, no dependencies, no trackers, no third-party requests.

Live: https://0xhmza.github.io/messaging-privacy-compare/

## Run it

Open `index.html` in a browser, or serve the folder with any static file server.

## Scoring

Each feature has a weight. The score is the share of applicable weight an app earns, out of 100: yes earns the full weight, partial half, unclear and no nothing. Features that do not apply are removed from that app's total. Headquarters, owner, platforms, servers and track record are not scored. Weights are an editorial choice.

## Files

| File | Contents |
|---|---|
| `data.js` | Apps, core feature cells, weights, radar axes, location timing, servers |
| `research.js` | Headquarters, owner, platforms, track record and the extra metrics |
| `crypto.js` | Encryption protocol and algorithms per app, with confidence level (not scored) |
| `jurisdiction.js` | Five, Nine and Fourteen Eyes membership and notable laws |
| `app.js` | Scoring, table, filters, side panel, routing |
| `profile.js` | Profile page and radar graph |

Cell statuses: `y` yes, `p` partial or opt-in, `n` no, `u` unclear, `x` not applicable. When you change a cell, add or update the source that supports it.

## Accuracy

Data was compiled on 2026-11-30. `research.js` was produced with OpenAI Codex (gpt-6.2-sol), then link-checked and spot-checked; not every claim was verified by hand. Many sources are press or secondary reports, some long-standing attributes come from general knowledge, and location ratings marked "Inferred" are judgements from each app's design. Track record ratings are judgements. Corrections are welcome.

## Design credit

The table layout is inspired by [models.dev](https://models.dev). No code or assets were copied.
