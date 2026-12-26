import { calculateLanded } from "./landed.js";

const cents = n => Math.round(n * 100);
const total = (base, id) => base.stack.find(row => row.id === id).total;

export function planFor(base) {
  if (!base.known) return null;
  const plan = [base.revenue, total(base, "trade"), total(base, "financing")].map(cents);
  return plan.every(n => Number.isSafeInteger(n) && n >= 0) && Number.isSafeInteger(cents(base.net)) ? plan : null;
}

// Reconcile the posted amounts in cents. All unedited rows retain their planned totals.
export function reconcile(base, values) {
  const plan = planFor(base);
  if (!plan || values.length !== 3 || !values.every(n => Number.isSafeInteger(n) && n >= 0)) return null;
  const changes = values.map((n, i) => i === 0 ? n - plan[i] : plan[i] - n);
  const start = cents(base.net);
  const end = changes.reduce((sum, n) => sum + n, start);
  if (!Number.isSafeInteger(end)) return null;
  const losses = changes.map(n => Math.max(0, -n));
  const largest = Math.max(...losses);
  const totalLoss = losses.reduce((a, b) => a + b, 0);
  return { start, end, changes, gap: base.minimum == null ? null : end - cents(base.minimum),
    driver: largest ? losses.indexOf(largest) : -1,
    share: largest ? Math.round(largest / totalLoss * 100) : 0 };
}

// Whole basis points only. Recalculate duty, receipts, bank fees and interest at every price.
export function discountLimit(cfg) {
  const base = calculateLanded(cfg);
  if (!base.known || base.headroom == null || !Number.isFinite(base.headroom) || cfg.price <= 0) return null;
  if (base.headroom < 0) return -1;
  let low = 0, high = 10000;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const result = calculateLanded(cfg, { priceMult: 1 - mid / 10000 });
    if (result.headroom >= 0) low = mid;
    else high = mid - 1;
  }
  return low;
}

export function sample(plan, hotel) {
  return [Math.round(plan[0] * .95), plan[1] + (hotel ? 120000 : 15000), plan[2] + (hotel ? 90000 : 5000)];
}
