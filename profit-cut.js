// profit-cut.js: draws what the calculator already worked out. It computes no profit of its own.
// Top: one unit's price, cut into goods, trade costs and what is left. Below: that last piece enlarged,
// with every further cut and the decision-maker's minimum as a line across it.
const TEXT = {
  zh: { price: '每單位售價', goods: '貨物成本', trade: '運費與交易成本', left: '留下', start: '邊際貢獻', financing: '資金成本', duty: '進口稅', lcFee: '信用狀費用', offer: '客戶折 5%', end: '真正剩下', min: '你的底線', replay: '再看一次', below: '跌破底線', above: '守住底線',
    aria: (a, b, c) => `利潤圖：邊際貢獻 ${a}，扣完之後剩 ${b}${c ? `，底線是 ${c}` : ''}。` },
  en: { price: 'Price per unit', goods: 'Goods', trade: 'Freight and deal costs', left: 'Left', start: 'Contribution margin', financing: 'Funding cost', duty: 'Import duty', lcFee: 'L/C fees', offer: 'Buyer’s 5% off', end: 'What is left', min: 'Your minimum', replay: 'Replay', below: 'Below minimum', above: 'Minimum holds',
    aria: (a, b, c) => `Profit chart: contribution margin ${a}; ${b} is left after every cut${c ? `; the minimum is ${c}` : ''}.` },
};
const INK = { goods: '#8d9a92', trade: '#b3baad', gold: '#d3a24a', green: '#1f5b47', red: '#b8432a', cut: '#c98a6c', line: '#b8432a', ink: '#1a211e', soft: '#5a655f' };
const clamp = (x) => Math.min(1, Math.max(0, x));
const part = (t, a, d) => clamp((t - a) / d);
const ease = (x) => 1 - (1 - x) ** 3;
const drop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2);
const mix = (a, b, k) => a + (b - a) * k;
// Close enough for a label's width: a Chinese character is a full em, the rest a little over half.
const long = (s, size) => [...String(s)].reduce((w, c) => w + (c > '\u2e80' ? size : size * 0.6), 0);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// base and after are results of calculateLanded; after is set only while the visitor is looking at the 5% question.
export function model(base, after) {
  const q = base.revenue / base.price;
  const at = (id) => base.stack.find((r) => r.id === id)?.perUnit ?? 0;
  const goods = at('goods'), trade = at('trade') + at('deal') + at('contingency');
  const cuts = ['duty', 'financing', 'lcFee'].map((id) => ({ id, value: at(id) * q })).filter((c) => c.id === 'financing' || c.value > 0);
  cuts.push({ id: 'offer', value: after ? base.net - after.net : 0, open: Boolean(after) });
  const net = after ? after.net : base.net;
  return { price: base.price, goods, trade, left: base.price - goods - trade, start: (base.price - goods - trade) * q, cuts, net, min: base.minimum };
}

export function setupProfitCut(host, button) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let now = null, from = null, time = 0, mode = null, begun = 0, frame = 0, seen = false, wait = 0, lang = 'zh', money = String;

  function update(base, after, opts) {
    lang = opts.lang; money = opts.money; button.textContent = TEXT[lang].replay;
    if (!base?.known || !(base.price > 0)) { now = null; host.replaceChildren(); host.hidden = true; button.hidden = true; return; }
    host.hidden = false; button.hidden = calm.matches;
    const next = model(base, after), key = JSON.stringify(next), old = now;
    now = next; now.key = key; now.unit = opts.unitMoney;
    host.setAttribute('aria-label', TEXT[lang].aria(money(next.start), money(next.net), next.min == null ? '' : money(next.min)));
    if (old && old.key !== key && seen && mode !== 'intro') { from = old; run('change'); } else if (!mode) draw();
  }
  function run(kind) {
    if (calm.matches) { mode = null; draw(); return; }
    mode = kind; begun = 0; if (kind === 'intro') wait = 0; time = 0; cancelAnimationFrame(frame); frame = requestAnimationFrame(tick);
  }
  function tick(t) {
    begun ||= t + wait; time = Math.max(0, (t - begun) / 1000);
    if (time > (mode === 'intro' ? 4.6 : 1.5)) { mode = null; wait = 0; draw(); return; }
    draw(); frame = requestAnimationFrame(tick);
  }

  function draw() {
    if (!now) return;
    const W = Math.round(host.clientWidth); if (!W) return;
    const small = W < 560, x = TEXT[lang], m = now, intro = mode === 'intro', change = mode === 'change';
    const t = time, fs = small ? 13 : 14.5, pad = small ? 2 : 6, barH = small ? 34 : 44, y0 = small ? 26 : 30;
    const H = small ? 408 : 452, top = small ? 146 : 158, foot = H - (small ? 46 : 36), full = W - pad * 2;
    const text = (px, py, s, o = {}) => `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" font-size="${o.size ?? fs}" font-weight="${o.weight ?? 500}" fill="${o.fill ?? INK.ink}" text-anchor="${o.anchor ?? 'start'}" opacity="${(o.op ?? 1).toFixed(2)}"${o.halo ? ' stroke="#f6f1e5" stroke-width="5" stroke-linejoin="round" paint-order="stroke"' : ''}>${esc(s)}</text>`;
    const box = (px, py, w, h, fill, o = {}) => `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="${o.rx ?? 3}" fill="${fill}" opacity="${(o.op ?? 1).toFixed(2)}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="1.5" stroke-dasharray="5 4"` : ''}/>`;
    let s = '';

    // One unit's price. It starts whole and gold; the costs are cut away one after the other.
    const wide = (v) => (full * v) / m.price, k1 = intro ? drop(part(t, 0.5, 0.6)) : 1, k2 = intro ? drop(part(t, 1.05, 0.6)) : 1;
    const gap = 5, g = wide(m.goods), d = wide(m.trade), l = Math.max(0, wide(m.left));
    s += text(pad, y0 - 11, `${x.price}　${now.unit(m.price)}`, { weight: 650 });
    s += box(pad, y0, full, barH, INK.gold);
    s += box(pad, y0 + 7 * k1, g * Math.min(1, k1), barH, INK.goods) + box(pad + g, y0 + 7 * k2, d * Math.min(1, k2), barH, INK.trade);
    if (k1 > 0) s += box(pad + g - gap / 2, y0 - 2, gap, barH + 12, '#f6f1e5', { op: k1, rx: 0 });
    if (k2 > 0) s += box(pad + g + d - gap / 2, y0 - 2, gap, barH + 12, '#f6f1e5', { op: k2, rx: 0 });
    const mid = y0 + barH / 2 + 5;
    if (g > 110) s += text(pad + 12, mid + 7 * k1, `${x.goods} ${now.unit(m.goods)}`, { op: k1, weight: 600 });
    const tradeText = `${x.trade} ${now.unit(m.trade)}`;
    const under = small || d < long(tradeText, fs) + 20;
    if (!under) s += text(pad + g + 10, mid + 7 * k2, tradeText, { op: k2, weight: 600 });
    if (l > 60) s += text(pad + g + d + 10, mid, small ? now.unit(m.left) : `${x.left} ${now.unit(m.left)}`, { op: k2, weight: 700 });

    // Enlarge the piece that is left.
    const open = intro ? ease(part(t, 1.6, 0.6)) : 1, max = Math.max(m.start, m.min ?? 0, m.net, 1) * 1.04;
    const Y = (v) => foot - ((foot - top) * Math.max(0, v)) / max;
    if (l > 0 && open > 0) s += `<path d="M${(pad + g + d + 2).toFixed(1)} ${y0 + barH + 3}L${(W - pad).toFixed(1)} ${y0 + barH + 3}L${W - pad} ${mix(y0 + barH + 3, top - 8, open).toFixed(1)}L${mix(pad + g + d, pad, open).toFixed(1)} ${mix(y0 + barH + 3, top - 8, open).toFixed(1)}Z" fill="url(#cut-glow)"/>`;

    if (under) s += text(Math.min(pad + g + 6, W - pad - long(tradeText, fs)), y0 + barH + 27, tradeText, { op: k2, size: fs - 0.5 });

    const steps = [{ id: 'start', value: m.start }, ...m.cuts, { id: 'end', value: m.net }], n = steps.length, slot = full / n, bw = Math.min(slot * (small ? 0.74 : 0.62), 118);
    let level = m.start;
    const was = (id) => (change && from ? (id === 'end' ? from.net : id === 'start' ? from.start : from.cuts.find((c) => c.id === id)?.value ?? 0) : 0);
    steps.forEach((c, i) => {
      const cx = pad + slot * (i + 0.5), bx = cx - bw / 2, go = 2.05 + i * 0.34, last = c.id === 'end';
      const k = intro ? drop(part(t, go, 0.55)) : change ? ease(part(t, last ? 0.35 : 0, 0.75)) : 1, show = intro ? part(t, go, 0.2) : 1;
      const v = change ? mix(was(c.id), c.value, k) : c.value * (c.id === 'start' || last ? k : 1);
      const bad = last && m.min != null && m.net < m.min;
      let y, h, fill;
      if (c.id === 'start') { y = Y(v); h = foot - y; fill = INK.gold; }
      else if (last) { y = Y(Math.max(0, v)); h = foot - y; fill = bad ? INK.red : INK.green; }
      else { const a = Y(level), b = Y(level - c.value * (intro ? 1 : k)); y = intro ? mix(a - 46, a, k) : a; h = b - a; fill = INK.cut; level -= c.value; }
      if (c.id === 'offer' && !c.open) { s += box(bx, Y(level), bw, 26, 'none', { stroke: '#a88f63', op: show }) + text(cx, Y(level) + 18, '?', { anchor: 'middle', weight: 700, fill: '#7c6330', op: show }); }
      else {
        s += box(bx, y, bw, Math.max(c.value ? 2 : 0, h), fill, { op: show });
        const amount = c.id === 'start' || last ? money(v) : `−${money(Math.abs(change ? v : c.value)).replace(/^-/, '')}`;
        const inside = h > 34 && (c.id === 'start' || last);
        s += text(cx, inside ? y + (small ? 21 : 25) : y + Math.max(2, h) + 18, small ? amount.replace(/^(−?)[A-Z]{3} /, '$1') : amount, { anchor: 'middle', weight: 700, size: small ? 13 : 15, fill: inside ? (c.id === 'start' ? INK.ink : '#fff') : INK.ink, op: show, halo: !inside });
      }
      // Join each cut to the next so the eye runs down the steps.
      if (i < n - 1) s += `<path d="M${(bx + bw).toFixed(1)} ${Y(level).toFixed(1)}H${(bx + slot).toFixed(1)}" stroke="#a5a08d" stroke-width="1" opacity="${show}"/>`;
      label(x[c.id] ?? x[c.id === 'end' ? 'end' : 'start'], small && lang === 'en' ? 9 : small ? 4 : lang === 'en' ? 20 : 9).forEach((line, r) => { s += text(cx, foot + 18 + r * 15, line, { anchor: 'middle', size: small ? (slot < 72 && lang === 'en' ? 11.5 : 12.5) : 14, weight: last ? 700 : 500, op: show }); });
    });
    if (m.min != null) {
      const k = intro ? ease(part(t, 2.9, 0.7)) : 1, y = Y(m.min), hit = m.net < m.min, beat = change && hit ? Math.sin(part(t, 0.7, 0.7) * Math.PI) : 0, tag = `${small && lang === 'en' ? 'Minimum' : x.min} ${money(m.min)}`, tw = long(tag, small ? 12.5 : 14) + 16;
      s += `<path d="M${pad} ${y.toFixed(1)}H${(pad + full * k).toFixed(1)}" stroke="${INK.line}" stroke-width="${(2 + beat * 3).toFixed(1)}" stroke-dasharray="7 5"/>`;
      const first = pad + slot / 2 - bw / 2, tx = first + 8, th = 24;
      s += box(tx, y + 5, tw, th, '#fff8ea', { rx: 4, op: k }) + text(tx + 8, y + 22, tag, { size: small ? 12.5 : 14, weight: 700, fill: INK.line, op: k });
    }
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs><linearGradient id="cut-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3a24a" stop-opacity=".5"/><stop offset="1" stop-color="#d3a24a" stop-opacity=".06"/></linearGradient></defs>${s}</svg>`;
  }
  // Two short lines at most; Chinese breaks by count, English between words.
  function label(name, size) {
    if (name.length <= size) return [name];
    if (!name.includes(' ')) return [name.slice(0, size), name.slice(size)];
    const words = name.split(' '); let a = '';
    while (words.length > 1 && (a + words[0]).length <= size) a += `${words.shift()} `;
    return a ? [a.trim(), words.join(' ')] : [words.shift(), words.join(' ')];
  }

  button.addEventListener('click', () => { seen = true; run('intro'); });
  new ResizeObserver(() => { if (!mode) draw(); }).observe(host);
  if (!calm.matches) {
    time = 0; mode = 'wait';
    const watch = new IntersectionObserver((news) => { if (news.at(-1).intersectionRatio < 0.45) return; watch.disconnect(); if (!seen) { seen = true; run('intro'); } }, { threshold: [0, 0.45, 0.6] });
    watch.observe(host);
  } else seen = true;
  // Anything the visitor changes before the opening has played is shown at once, not after it.
  // later: hold the next change back a moment, while the page scrolls to the chart.
  return { update, later: (ms) => { wait = ms; }, now: () => { if (!seen || mode === 'intro') { seen = true; cancelAnimationFrame(frame); mode = null; draw(); } } };
}
