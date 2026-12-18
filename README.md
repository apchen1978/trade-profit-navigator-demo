# Trade Profit Navigator

A static demo that shows how a small change in price, cost or payment terms moves
the contribution margin on an order, and which change to test first.

- Plain HTML/CSS/JavaScript, no build step, no external calls
- Demo data only; open `index.html` through any static server (e.g. `python -m http.server`)
- The default case is the Abu Dhabi hotel order (`?case=gulf-001`); the running-shoe
  example is at `?case=case-001` and the small food-packaging order at `?case=food-001`
- Chinese is the default; add `?lang=en` for English

## First-visit guide

A short guide (`guide.js`, copy in `guide-copy.js`) opens on the first visit in a browser
tab and does not open again on reload. The "First time here?" button under the intro
reopens it. Add `?guide=0` to skip it, for example for screenshots.

Profit words follow Taiwan accounting usage: **contribution margin** (邊際貢獻: price less goods,
freight and deal costs, before payment terms and risk) and **adjusted contribution margin**
(調整後邊際貢獻: after funding cost, duty and fees). The minimum (底線) is compared with the
adjusted figure. Neither is net profit (淨利): overhead and tax are not deducted.

## Tests

```
node --test
```
