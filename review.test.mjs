import test from "node:test";
import assert from "node:assert/strict";
import { CASE_GULF_001 as hotel, CASES } from "./cases.js";
import { calculateLanded } from "./landed.js";
import { discountLimit, planFor, reconcile, sample } from "./review.js";

function config(order) {
  return { ...order.landed, price:order.sellingPrice, quantity:order.quantity, goodsCost:order.purchasePrice };
}
const cfg = config(hotel);
const base = calculateLanded(cfg);
const plan = planFor(base);

test("hotel settlement separates the three changes and keeps the floor", () => {
  assert.deepEqual(plan,[14400000,1260000,285593]);
  assert.deepEqual(reconcile(base,sample(plan,true)), {
    start:3314407,end:2384407,changes:[-720000,-120000,-90000],
    gap:-495593,driver:0,share:77
  });
  assert.equal(reconcile(base,plan).driver,-1);
  assert.equal(reconcile(base,[plan[0]+100,plan[1]+120,plan[2]]).driver,1);
  assert.equal(reconcile(base,[plan[0],plan[1],plan[2]+1]).driver,2);
  assert.equal(reconcile(base,[0,0,0]).changes[0],-14400000);
});

test("missing charges, minimum and invalid amounts do not become zero", () => {
  for (const x of [null,NaN,-1,Infinity,1.5]) assert.equal(reconcile(base,[x,0,0]),null);
  assert.equal(discountLimit({...cfg,minimumContribution:null}),null);
  assert.equal(discountLimit({...cfg,activeTerms:"D",lcFeePct:null}),null);
  assert.equal(discountLimit({...cfg,minimumContribution:34000}),-1);
  assert.equal(discountLimit({...cfg,minimumContribution:33144.07}),0);
});

test("the next basis point breaches the minimum across payment terms and duty settings", () => {
  assert.equal(discountLimit(cfg),301);
  for (const order of Object.values(CASES).filter(o => o.landed)) {
    for (const activeTerms of Object.keys(order.landed.terms)) {
      for (const dutyBearer of ["SELLER","BUYER"]) {
        const c = {...config(order),activeTerms,dutyBearer,lcFeePct:.01};
        const limit=discountLimit(c);
        const room = bp => calculateLanded(c,{priceMult:1-bp/10000}).headroom;
        if (limit===-1) assert.ok(room(0)<0);
        else { assert.ok(room(limit)>=0); assert.ok(room(limit+1)<0); }
      }
    }
  }
});
