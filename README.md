# Messenger Security Ranking

A static page that ranks popular messaging apps by security features and shows where their servers are and how exposed they are to location inference through delivery-receipt timing. No build step, no dependencies, no trackers, no third-party requests.

Live: https://0xhmza.github.io/messaging-privacy-compare/

## Run it

Open `index.html` in a browser, or serve the folder with any static file server.

## Scoring

Each security feature has a weight (they add up to 100). Yes earns the full weight, partial earns half, unclear and no earn nothing. Features that do not apply are removed from that app's total. Phone number requirement, metadata and server jurisdiction are shown but not scored.

## Update the data

Everything is in `data.js`:

- `UPDATED`: date shown on the page.
- `FEATURES`: the columns and their weights.
- `APPS`: one entry per app, with its feature cells and sources.
- `LOCATION`: delivery-receipt timing rating per app.
- `SERVERS`: server jurisdiction per app. An entry without a source is shown as unconfirmed.

Cell statuses: `y` yes, `p` partial or opt-in, `n` no, `u` unclear, `x` not applicable.

When you change a cell, add or update the source that supports it.

## Accuracy

Data was compiled on 2026-11-30. Many sources are press or secondary reports. Some long-standing attributes come from general knowledge and were not re-verified. Location ratings marked "Inferred" are judgements from each app's design, not measurements. Corrections are welcome.

## Design credit

The layout is inspired by [models.dev](https://models.dev). No code or assets were copied.
