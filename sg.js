import { estimate } from './sg-model.js'

function render(o,t) {
  const result = estimate(o)
  const {funding,balance} = result
  byId('result').textContent = funding === null ? t('先選付款條件','Choose a payment schedule') :
    (balance < 0 ? t('計入資金成本後虧損 ','Loss after funding ') : t('扣除資金成本後剩 ','After funding ')) + usd(Math.abs(balance))
  byId('why').textContent = t('原估剩餘 ','Before funding ') + usd(o.sales-o.cost) +
    (funding===null ? t(' · 資金成本待算',' · Funding pending') : t(' · 資金成本 ',' · Funding cost ') + usd(funding))
  byId('action').textContent = o.qty < o.moq ? t('低於起訂量，先向工廠詢價。','Below minimum. Request a new factory quote.') :
    funding === null ? t('先問買方哪一天付款。','Ask when the buyer will pay.') :
    balance < 0 ? t('重談價格或預付比例，再決定要不要接。','Revisit price or the advance before committing.') :
    t('請財務核對條件，再交負責人覆核。','Check terms with finance before seeking approval.')
  return result
}
const station = 'https://paulstradecraft.com'
const byId = id => document.getElementById(id)
const usd = n => (n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})

window.addEventListener('message', event => {
  if(event.origin !== station || event.source !== parent || parent === window) return
  const o = event.data
  if(o?.type !== 'sg.v1.preview' || o.tool !== 'profit' ||
     !['pending','advance','net30','net90'].includes(o.payment) ||
     ![o.price,o.qty,o.moq,o.cost,o.sales,o.goods,o.shipDays,o.arrivalDays].every(n=>Number.isFinite(n)&&n>=0) ||
     !Number.isSafeInteger(o.qty) || o.qty<1 || o.price<=0 || o.goods>o.cost || o.arrivalDays<o.shipDays) return
  document.documentElement.lang = o.en ? 'en' : 'zh-Hant'
  const t = (zh,en) => o.en ? en : zh
  byId('source').textContent = t('訂單金額 ','Order value ') + usd(o.sales) + t(' · 已列成本 ',' · Listed costs ') + usd(o.cost)
  const value = render(o,t)
  parent.postMessage({type:'sg.v1.result',tool:o.tool,seq:o.seq,value,height:document.querySelector('main').offsetHeight},station)
})
