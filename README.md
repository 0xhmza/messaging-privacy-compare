# Messenger Privacy Compared

A static web page comparing the privacy features of popular messaging apps. No build step, no dependencies, no trackers, no third-party requests.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python -m http.server 8000
```

## Update the data

Everything is in `data.js`:

- `UPDATED`: date shown on the page.
- `FEATURES`: the columns.
- `APPS`: one entry per app, with a cell for every feature and a list of sources.

Cell statuses: `y` yes, `p` partial or opt-in, `n` no, `u` unclear, `x` not applicable.

When you change a cell, add or update the source that supports it.

## Accuracy

Data was compiled on 2026-11-30. Recent changes were checked against the linked sources, many of which are press or secondary reports. Some long-standing attributes come from general knowledge and were not re-verified. Corrections are welcome.

## Publish with GitHub Pages

In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. On a free GitHub plan the repository must be public.
