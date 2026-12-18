# Trade Profit Navigator

A static demo that shows how a small change in price, cost or payment terms moves
the take-home on an order, and which change to test first.

- Plain HTML/CSS/JavaScript, no build step, no external calls
- Demo data only; open `index.html` through any static server (e.g. `python -m http.server`)
- The default case is the Abu Dhabi hotel order (`?case=gulf-001`); the running-shoe
  example is at `?case=case-001` and the small food-packaging order at `?case=food-001`
- Chinese is the default; add `?lang=en` for English

## First-visit guide

A short guide (`guide.js`, copy in `guide-copy.js`) opens on the first visit in a browser
tab and does not open again on reload. The "First time here?" button under the intro
reopens it. Add `?guide=0` to skip it, for example for screenshots.

The page uses two words for profit: **on paper** (紙上毛利, before payment terms and risk)
and **take-home** (實拿, after them).

## Tests

```
node --test
```
