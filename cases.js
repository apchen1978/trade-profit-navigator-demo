// cases.js — scenario data only. Every case here is demo data; nothing in this file is a
// method. To use the tool for another trade, add a case here (or in a separate file that
// exports one) and leave navigator.js / landed.js / pack.js untouched. See docs/SWAP_GUIDE.md.

import { GULF_BASELINE as baseline } from "./cases/gulf-hospitality-baseline.js";

export const CASE_001 = {
  id: "TPN-001",
  label: "DEMO USD BASELINE / INSPIRED BY PUBLIC CLAIM / NOT VERIFIED",
  product: "Running shoe",
  market: "Southeast Asia → international retail",
  quantity: 1000,
  unit: "pairs",
  unitZh: "雙",
  purchasePrice: 18,
  sellingPrice: 110,
  currency: "USD",
  moq: 1000,
  paymentTerms: "30% deposit / balance before shipment",
  evidence: "PUBLIC_CLAIM",
  valuePool: true,
  sellingLabel: "Retail price (reference)",
  valuePoolNote: "Retail reference price less manufacturing cost: the value pool between factory and shelf. It is not what a factory or trader earns; freight, duty, importer and retailer margin all sit inside it.",
  knownCosts: { manufacturing: 18 },
  unknowns: ["Freight, import duties and warehousing", "Returns and after-sales cost", "Whether the channel price is achievable"]
};

// Reuses only the disclosed planning basis of CDD's Gulf Coast Hospitality
// fixture. It is not a live integration, shared session, or order approval.
export const CASE_GULF_001 = {
  id: "GULF-001",
  caseBaseline: { id: baseline.id, version: baseline.version },
  label: "DEMO CONNECTED CASE / DECISION DESK PLANNING BASIS / NOT COMMITTABLE",
  product: "Hospitality interior products (demo)",
  market: "UAE → Abu Dhabi hospitality projects (demo)",
  quantity: baseline.quantity,
  unit: "metres",
  unitZh: "公尺",
  unitContributionNote: "Planning price less known goods, trade, and project cost per metre of finished width. It does not resolve payment terms.",
  purchasePrice: baseline.costsPerUnitUsd.goods, // Demo input, not a supplier quote
  sellingPrice: baseline.pricePerUnitUsd,
  currency: "USD",
  moq: baseline.quantity,
  paymentTerms: "Not settled: the tender says 90 days after delivery; a referral note mentions 30% advance",
  paymentNote: "Context only · the payment contradiction is not used to rank a lever",
  evidence: "SYNTHETIC",
  knownCosts: { manufacturing: baseline.costsPerUnitUsd.goods, tradeAndProject: Math.round((baseline.costsPerUnitUsd.tradeLogistics + baseline.costsPerUnitUsd.dealSpecific + baseline.costsPerUnitUsd.contingency) * 100) / 100 },
  extraCostLabel: "Known trade + project cost",
  connectionNote: "Shared planning basis with the Commercial Decision Desk Gulf Coast Hospitality sample: 12,000 metres (one metre = one metre of finished width, excluding on-site installation) × USD 12 CIF, with USD 6.60 goods cost and USD 2.40 known trade/project/reserve cost per metre. The USD 6.60 goods cost is a demo assumption, not a supplier quote. The released volume and binding payment terms remain unresolved.",
  economicsBoundary: "KNOWN DECISION DESK PLANNING COSTS · RELEASED VOLUME AND BINDING PAYMENT TERMS REMAIN UNKNOWN",
  totalContributionNote: "Matches the decision desk planning figure. Funding cost from the unresolved payment terms is not deducted yet; the adjusted contribution margin above does that.",
  // Landed-economics basis. tradeCost, dealCost, contingency and the minimum come
  // from the canonical demo case (USD 12,600 / 10,800 / 5,400;
  // fixed minimum USD 28,800). Everything marked ASSUMPTION is illustrative and editable.
  landed: {
    tradeCost: baseline.costsPerUnitUsd.tradeLogistics,
    dealCost: baseline.costsPerUnitUsd.dealSpecific,
    contingency: baseline.costsPerUnitUsd.contingency,
    minimumContribution: baseline.minimumNetContributionUsd,
    dutyRate: 0.05, // ASSUMPTION: illustrative rate; verify for the actual HS code and destination
    dutyBearer: "BUYER", // Baseline buyer-borne duty; switching the bearer alone is not a full DDP quote
    costOfCapital: 0.08, // ASSUMPTION: annual cost of funding working capital
    fxShare: 1, // ASSUMPTION: goods cost is paid in a currency other than the quote currency
    timeline: { depositShare: 0.3, depositDay: 0, balanceDay: 45, otherCostDay: 60, deliveryDay: 75 }, // ASSUMPTION: schedule
    terms: {
      A: { label: "Tender: payment 90 days after delivery", receipts: [{ share: 1, base: "delivery", offset: 90, late: true }] },
      B: { label: "Referral note: 30% advance; timing of the other 70% unknown (assumed before shipment)", receipts: [{ share: 0.3, day: 0 }, { share: 0.7, day: 60, late: true }] },
      // First-order options a seller could propose. Schedules are ASSUMPTIONS the decision-maker can compare, not terms any buyer has agreed.
      C: { label: "Staged: 30% at order, 40% before shipment, 30% 30 days after delivery", receipts: [{ share: 0.3, day: 0 }, { share: 0.4, day: 60 }, { share: 0.3, base: "delivery", offset: 30, late: true }] },
      D: { label: "Letter of credit at sight: paid when shipping documents are accepted", lc: true, receipts: [{ share: 1, day: 62, late: true }] },
      E: { label: "Full prepayment before production", receipts: [{ share: 1, day: 0 }] },
    },
    activeTerms: "A",
  },
  unknowns: ["Released purchase-order quantity and phased schedule", "Binding 30% / 70% payment triggers", "Final commercial approver and scope acceptance"]
};

// A small first order, for readers whose deals are nearer USD 30,000 than USD 144,000.
// Every number is an invented example; nothing here is a quote or a real customer.
export const CASE_FOOD_001 = {
  id: "FOOD-001",
  label: "DEMO SMALL ORDER / EXAMPLE NUMBERS / NOT VERIFIED",
  product: "Paper food boxes (demo)",
  market: "Taiwan → Malaysia bakery chain (demo)",
  quantity: 30000,
  unit: "pieces",
  unitZh: "個",
  unitContributionNote: "Example price less example goods, freight and document cost per box. It does not settle the payment terms.",
  purchasePrice: 0.58, // Demo input, not a supplier quote
  sellingPrice: 1,
  currency: "USD",
  moq: 20000,
  paymentTerms: "Buyer asks for payment 60 days after delivery (not agreed)",
  paymentNote: "Context only · the buyer's request, not an agreed term",
  evidence: "SYNTHETIC",
  knownCosts: { manufacturing: 0.58, tradeAndProject: 0.13 },
  extraCostLabel: "Known freight + documents cost",
  connectionNote: "A small example first order: 30,000 boxes at USD 1.00 is USD 30,000 of revenue. All figures are example data, not a quote and not a real customer.",
  economicsBoundary: "EXAMPLE FIGURES · PAYMENT TERMS AND CERTIFICATES REMAIN UNCONFIRMED",
  totalContributionNote: "Example contribution margin before payment terms, funding cost and duty are taken into account.",
  landed: {
    tradeCost: 0.07, // ASSUMPTION: freight to the buyer's port
    dealCost: 0.04, // ASSUMPTION: documents, testing and sampling
    contingency: 0.02, // ASSUMPTION
    minimumContribution: 6000, // Example minimum set by the owner: 20% of the USD 30,000 revenue
    dutyRate: 0.05, // ASSUMPTION: illustrative rate; verify for the actual HS code and destination
    dutyBearer: "BUYER",
    costOfCapital: 0.1, // ASSUMPTION: a small firm's annual cost of working capital
    fxShare: 1, // ASSUMPTION: goods are paid in another currency than the quote currency
    timeline: { depositShare: 0.3, depositDay: 0, balanceDay: 20, otherCostDay: 30, deliveryDay: 45 }, // ASSUMPTION: schedule
    terms: {
      A: { label: "Buyer's request: payment 60 days after delivery", receipts: [{ share: 1, base: "delivery", offset: 60, late: true }] },
      B: { label: "Buyer offers: 30% advance, 70% 30 days after delivery", receipts: [{ share: 0.3, day: 0 }, { share: 0.7, base: "delivery", offset: 30, late: true }] },
      C: { label: "Staged: 30% at order, 40% before shipment, 30% 30 days after delivery", receipts: [{ share: 0.3, day: 0 }, { share: 0.4, day: 30 }, { share: 0.3, base: "delivery", offset: 30, late: true }] },
      D: { label: "Letter of credit at sight: paid when shipping documents are accepted", lc: true, receipts: [{ share: 1, day: 32, late: true }] },
      E: { label: "Full prepayment before production", receipts: [{ share: 1, day: 0 }] },
    },
    activeTerms: "A",
  },
  unknowns: ["Whether the buyer accepts an advance or staged payment", "Food-contact certificate for the destination market", "Reorder volume after the first order"]
};

export const CASES = {
  "case-001": CASE_001,
  "gulf-001": CASE_GULF_001,
  "food-001": CASE_FOOD_001,
};
