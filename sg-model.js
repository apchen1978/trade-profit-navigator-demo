import { calculateLanded } from './landed.js'

// The timing and rate are illustrative. The lot costs and lead times come from Station.
export function estimate(order) {
  if (order.payment === 'pending') return {funding:null, balance:null}
  const ship = order.shipDays
  const receipts = order.payment === 'advance'
    ? [{share:0.3,day:0},{share:0.7,day:ship}]
    : [{share:1,base:'delivery',offset:order.payment === 'net30' ? 30 : 90}]
  const result = calculateLanded({
    quantity:order.qty, price:order.price, goodsCost:order.goods/order.qty,
    tradeCost:(order.cost-order.goods)/order.qty, dealCost:0, contingency:0,
    dutyRate:0, dutyBearer:'BUYER', costOfCapital:0.08,
    timeline:{depositShare:0.3,depositDay:0,balanceDay:ship,otherCostDay:ship,deliveryDay:order.arrivalDays},
    activeTerms:'sample', terms:{sample:{receipts}}
  })
  const funding = Math.round(result.financing.perUnit * order.qty * 100) / 100
  return {funding, balance:Math.round(result.net*100)/100}
}
