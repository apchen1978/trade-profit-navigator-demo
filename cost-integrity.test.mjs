import test from "node:test";
import assert from "node:assert/strict";
import { CASE_GULF_001 as order } from "./cases.js";
import { calculateLanded, compareTerms, sensitivity } from "./landed.js";

const base = { ...order.landed, price: order.sellingPrice, quantity: order.quantity, goodsCost: order.purchasePrice };

test("missing L/C fees cannot produce a net result, verdict or sensitivity", () => {
  const lc = { ...base, activeTerms: "D", lcFeePct: null };
  assert.equal(calculateLanded(lc).known, false);
  assert.equal(calculateLanded(lc).belowMinimum, null);
  assert.equal(sensitivity(lc).known, false);
  assert.equal(compareTerms(base).rows.find(r => r.key === "D").net, null);
  assert.equal(calculateLanded({...lc, lcFeePct: 0}).headroom, 6660.30);
  assert.equal(calculateLanded({...lc, lcFeePct: 0.05}).headroom, -539.70);
});
test("missing cost, explicit zero, exact floor and discount are distinct", () => {
  assert.equal(calculateLanded({...base, tradeCost: null}).known, false);
  assert.equal(calculateLanded({...base, tradeCost: 0}).known, true);
  assert.equal(calculateLanded({...base, minimumContribution: 33144.07}).headroom, 0);
  assert.equal(calculateLanded(base, {priceMult: 0.95}).headroom, -2855.93);
});
