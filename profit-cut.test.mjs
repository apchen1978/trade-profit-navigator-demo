import { test } from "node:test";
import assert from "node:assert/strict";
import { model } from "./profit-cut.js";
import { calculateLanded } from "./landed.js";
import { CASES } from "./cases.js";

const config = (c) => ({ ...c.landed, quantity: c.quantity, price: c.sellingPrice, goodsCost: c.purchasePrice });

// Whatever the terms, the bars must add up: what is left at the start, less every cut, is the figure the page reports.
for (const c of Object.values(CASES).filter((x) => x.landed)) {
  test(`${c.id}: the drawn cuts add up to the calculated result`, () => {
    for (const activeTerms of Object.keys(c.landed.terms)) for (const dutyBearer of ["BUYER", "SELLER"]) {
      const cfg = { ...config(c), activeTerms, dutyBearer, lcFeePct: 0.01 };
      const base = calculateLanded(cfg), after = calculateLanded(cfg, { priceMult: 0.95 });
      for (const m of [model(base, null), model(base, after)]) {
        const drawn = m.start - m.cuts.reduce((sum, cut) => sum + cut.value, 0);
        assert.ok(Math.abs(drawn - m.net) < 0.01, `${activeTerms} ${dutyBearer}: ${drawn} vs ${m.net}`);
        assert.ok(Math.abs(m.goods + m.trade + m.left - m.price) < 1e-9);
      }
      assert.equal(model(base, after).net, after.net);
    }
  });
}
