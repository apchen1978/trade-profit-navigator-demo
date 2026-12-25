# Trade Profit Navigator

A static demo that shows how a small change in price, cost or payment terms moves
the contribution margin on an order, and which change to test first.

- Plain HTML/CSS/JavaScript, no build step, no external calls
- Demo data only; open `index.html` through any static server (e.g. `python -m http.server`)
- The default case is the Abu Dhabi hotel order (`?case=gulf-001`); the running-shoe
  example is at `?case=case-001` and the small food-packaging order at `?case=food-001`
- Chinese is the default; add `?lang=en` for English

## First-visit guide

The guide is available under the intro. It opens automatically on a first visit only for the shoe case unless ?guide=0 is set. The 5% test compares against the current quote without rewriting the inputs, saved URL or summary.

Profit words follow Taiwan accounting usage: **contribution margin** (邊際貢獻: price less goods,
freight and deal costs, before payment terms and risk) and **adjusted contribution margin**
(調整後邊際貢獻: after funding cost, duty and fees). The minimum (底線) is compared with the
adjusted figure. Neither is net profit (淨利): overhead and tax are not deducted.

## The cut chart

`profit-cut.js` draws one unit's price being cut down to the adjusted contribution margin, with the minimum as a line across it. It reads the results of `landed.js` and computes no profit of its own; `profit-cut.test.mjs` checks that the drawn cuts add up to the reported figure for every case and every payment term. It plays once when it comes into view, and stands still for reduced motion.

## Tests

```
node --test
```

## Static asset versions

After editing local JS or CSS, run `node asset-versions.test.mjs --write` and commit the updated HTML alongside the changes. Run `node --test asset-versions.test.mjs` to detect stale content versions. GitHub Pages serves the checked-in HTML directly. The import maps cover the current static relative imports, with LF-normalized hashes. Existing cached HTML can remain until its own expiry.
