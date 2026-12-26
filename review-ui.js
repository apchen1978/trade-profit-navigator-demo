import { planFor, reconcile, discountLimit, sample } from "./review.js";
import { calculateLanded } from "./landed.js";

const dollars = n => (n < 0 ? "−" : "") + "$" + (Math.abs(n) / 100).toLocaleString("en-US", {
  minimumFractionDigits: 2, maximumFractionDigits: 2
});
const signed = n => (n > 0 ? "+" : "") + dollars(n);
const $ = id => document.getElementById(id);

function bridge(result, labels, t) {
  const steps = [result.start];
  for (const change of result.changes) steps.push(steps.at(-1) + change);
  const min = Math.min(0, ...steps), max = Math.max(0, ...steps);
  const x = n => (n - min) / (max - min || 1) * 300;
  return [t("原估","Plan"), ...labels, t("結算","Actual")].map((label, i) => {
    const middle = i > 0 && i < 4;
    const from = middle ? steps[i-1] : 0;
    const to = steps[Math.min(i, 3)];
    const color = middle ? (to < from ? "#bd5135" : "#258061") : "#164f41";
    return `<div class="bridge-row"><span>${label}</span>
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 12H300" stroke="#e9e2d4" stroke-width="2"/>
        <rect x="${x(Math.min(from,to))}" y="4" rx="3" width="${Math.abs(x(from)-x(to))}" height="16" fill="${color}"/>
        <path d="M${x(0)} 0v24" stroke="#968d79" stroke-width="2"/>
      </svg><b>${middle ? signed(to-from) : dollars(to)}</b></div>`;
  }).join("");
}

export function showReview(cfg, base, parsed, lang, id) {
  const t = (zh,en) => lang === "zh" ? zh : en;
  const plan = planFor(base);
  const key = "tpn.reminder.v1/" + id;
  const open = $("review-open"), dialog = $("settlement"), note = $("review-note");
  const labels = [t("銷售收入","Sales"), t("出口前費用","Export costs"), t("融資成本","Funding")];
  const actions = [
    t("先談折扣","Negotiate the discount"), t("提高預付款","Ask for a larger deposit"),
    t("重核出口前費用","Check export costs"), t("重談最低訂量","Revisit minimum quantity")
  ];
  const advice = [
    t("先問買方願意承諾多少數量，再決定折幅。","Ask what quantity the buyer will commit to before offering a discount."),
    t("請買方確認預付比例與到帳日，再請財務重算資金成本。","Confirm the deposit and receipt date with the buyer, then ask finance to recalculate funding."),
    t("請貨代更新費用明細與有效期，確認哪些費用由我方負擔。","Ask the forwarder for an itemized quote, validity date and your share of costs."),
    t("請工廠確認各數量的單價，再向買方確認最低採購量。","Check volume prices with the factory and confirm the minimum order with the buyer.")
  ];
  const blocked = !plan || !parsed.moq || cfg.quantity < parsed.moq;
  const limit = blocked ? null : discountLimit(cfg);
  const ceiling = !plan ? base.reason || t("請先補齊報價。","Complete the quote first.")
    : blocked ? t("先確認並滿足最低訂量。","Check and meet the minimum quantity first.")
    : limit === null ? t("請先設定底線。","Set a minimum first.")
    : limit < 0 ? t("原價已低於底線，先重談條件。","The original price already misses the minimum. Renegotiate first.")
    : t("依目前報價與底線，最多可折 ","Current discount limit: ") + (limit / 100).toFixed(2) + "%";
  open.textContent = t("結案回顧：錢少在哪裡？ ↗","Where did the margin go? ↗");
  open.hidden = false;
  function cause(driver, loss) {
    if (driver < 0) return t("沒有減少貢獻的項目。","No adverse changes.");
    const prefix = [
      t("銷售收入少了 ","Sales fell by "),
      t("出口前費用多了 ","Export costs rose by "),
      t("融資成本多了 ","Funding costs rose by ")
    ];
    return prefix[driver] + dollars(loss);
  }
  function reminder() {
    note.replaceChildren();
    note.hidden = true;
    let r;
    try { r = JSON.parse(localStorage.getItem(key)); } catch { return; }
    if (!r || !Number.isInteger(r.action) || !actions[r.action] || ![-1,0,1,2].includes(r.driver) || ![r.start,r.end,r.loss].every(Number.isSafeInteger)) return;
    note.hidden = false;
    note.innerHTML = `<b>${t("上次示範結案","Last sample order")}</b>
      <p>${dollars(r.start)} → ${dollars(r.end)}</p><p>${cause(r.driver, r.loss)}</p><strong>${actions[r.action]}</strong>
      <p>${advice[r.action]}</p><p>${ceiling}</p>
      <button type="button" id="forget-review">${t("移除提醒","Remove reminder")}</button>`;
    $("forget-review").onclick = () => {
      try { localStorage.removeItem(key); reminder(); open.focus(); }
      catch { $("forget-review").textContent = t("無法移除","Cannot remove"); }
    };
  }
  reminder();
  open.onclick = () => {
    dialog.innerHTML = `<header><div><small>${t("訂單回顧　／　示範資料","ORDER REVIEW　/　SAMPLE DATA")} · USD</small>
      <h2 id="review-heading">${t("報價時有賺，最後剩多少？","How much did you keep?")}</h2></div>
      <button type="button" id="review-close" aria-label="${t("關閉","Close")}">×</button></header>
      <div class="review-paper"></div>`;
    const paper = dialog.querySelector(".review-paper");
    $("review-close").onclick = () => dialog.close();
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!plan) { paper.textContent = ceiling; return; }
    const trial = sample(plan, id === "GULF-001");
    paper.innerHTML = `<div id="review-result" aria-live="polite"></div>
      <div class="review-grid"><section>
      <h3>${t("01　錢差在哪裡","01　What changed")}</h3>
      <div id="review-bridge"></div><p id="review-cause"></p></section>
      <section><h3>${t("02　換成你的結算數字","02　Try your settlement figures")}</h3>
      <div class="review-row"><span>${t("整筆訂單","Order totals")}</span><span>${t("原估","Plan")}</span><span>${t("結算","Actual")}</span></div>
      ${labels.map((label,i)=>`<label class="review-row">${label}<span>${dollars(plan[i])}</span>
        <input type="number" step=".01" min="0" required inputmode="decimal" value="${(trial[i]/100).toFixed(2)}"></label>`).join("")}
      <button type="button" id="reset-review">${t("還原預估","Reset to plan")}</button>
      <button type="button" id="sample-review">${t("重看範例","Load example")}</button>
      <p>${t("範例假設收入少 5%，出口前費用與融資成本增加。其他項目沿用報價，含已列的稅費。比較調整後邊際貢獻，未扣管銷與所得稅。","Example: sales fall 5% and export and funding costs rise. Other lines including duties and fees stay as quoted. Adjusted contribution excludes overhead and income tax.")}</p></section></div>
      <section class="review-next"><h3>${t("03　下一筆先談什麼？","03　What will you negotiate next?")}</h3>
      <select aria-label="${t("下一筆優先事項","Next priority")}">${actions.map((s,i)=>`<option value="${i}">${s}</option>`).join("")}</select>
      <p id="review-advice"></p><strong>${ceiling}</strong>
      <button id="check-limit" type="button" ${limit > 0 ? "" : "hidden"}>${t("試算這個折幅","Test this discount")}</button>
      <p id="limit-result" role="status"></p>
      <p>${t("只在這個瀏覽器保留同案例最近一次採用的提醒。原報價不變。","Only the latest reminder for this case is saved in this browser. The quote stays unchanged.")}</p>
      <button id="use-review" type="button">${t("我已覆核，留給下一筆 →","Reviewed · Save for next quote →")}</button>
      <p id="review-error" role="alert"></p></section>`;
    const fields = [...paper.querySelectorAll("input")];
    const choice = paper.querySelector("select");
    let manual = false;
    function refresh() {
      const values = fields.map(f => f.validity.valid ? Math.round(f.valueAsNumber * 100) : NaN);
      const result = reconcile(base, values);
      $("use-review").disabled = !result;
      if (!result) {
        $("review-result").textContent = t("三項金額都要填寫，請用非負數，最多兩位小數。","Enter all three amounts, zero or above, with up to two decimals.");
        $("review-bridge").replaceChildren();
        $("review-cause").replaceChildren();
        $("review-advice").replaceChildren();
        return;
      }
      const {start,end,driver,gap,share} = result;
      const floor = gap === null ? t("尚未設定底線","No minimum set") :
        (gap < 0 ? t("低於底線 ","Below minimum by ") : gap > 0 ? t("高於底線 ","Above minimum by ") : t("剛好達到底線","At the minimum")) + (gap ? dollars(Math.abs(gap)) : "");
      $("review-result").innerHTML = `<div>${t("原估剩下","Planned")}<b>${dollars(start)}</b></div>
        <div>${t("結算剩下","Actual")}<b>${dollars(end)}</b></div>
        <div>${t("差額","Change")}<b class="${end < start ? "negative" : ""}">${signed(end-start)}</b></div>
        <strong>${floor}</strong>`;
      $("review-bridge").innerHTML = bridge(result, labels, t);
      const loss = driver < 0 ? 0 : -result.changes[driver];
      $("review-cause").textContent = cause(driver, loss) + (driver < 0 ? "" :
        t(`，占所有減少項目的 ${share}%。`, `, accounting for ${share}% of the losses before offsets.`));
      if (!manual) choice.value = String([0,2,1][driver] ?? 0);
      $("review-advice").textContent = advice[choice.value];
      $("use-review").onclick = () => {
        try { localStorage.setItem(key, JSON.stringify({start,end,driver,loss,action:Number(choice.value)})); }
        catch { $("review-error").textContent = t("瀏覽器無法保存，仍可試算。","Storage unavailable. You can still compare."); return; }
        reminder();
        dialog.close();
        note.scrollIntoView({block:"center"});
      };
    }
    choice.onchange = () => { manual = true; refresh(); };
    fields.forEach(f => f.oninput = refresh);
    function fill(values) {
      fields.forEach((f,i) => f.value = (values[i]/100).toFixed(2));
      manual = false;
      refresh();
    }
    $("reset-review").onclick = () => fill(plan);
    $("sample-review").onclick = () => fill(trial);
    $("check-limit").onclick = () => {
      if (!(limit > 0)) return;
      const test = calculateLanded(cfg, {priceMult:1-limit/10000});
      $("limit-result").textContent = t("只改折扣，原估條件下剩 ","Discount alone leaves ") + dollars(Math.round(test.net*100)) +
        t("，比底線多 "," · room above minimum ") + dollars(Math.round(test.headroom*100)) + t("。未沿用本次超支。",". Excludes the sample overruns.");
    };
    refresh();
  };
}
