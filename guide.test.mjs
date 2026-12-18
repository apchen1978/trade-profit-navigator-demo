// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GUIDE } from './guide-copy.js';
import { ZH, SENTENCES } from './i18n.js';

const flat = (g) => [g.title, g.lead, g.stepsTitle, ...g.steps, g.termsTitle, ...g.terms.flat(), g.demo, g.start, g.close, g.reopen];

test('guide has the same shape in Chinese and English', () => {
  assert.equal(GUIDE.zh.steps.length, GUIDE.en.steps.length);
  assert.equal(GUIDE.zh.terms.length, GUIDE.en.terms.length);
  assert.ok(GUIDE.zh.steps.length >= 3 && GUIDE.zh.steps.length <= 4);
  for (const g of [GUIDE.zh, GUIDE.en]) for (const text of flat(g)) assert.ok(typeof text === 'string' && text.trim(), 'empty guide text');
});

test('Chinese guide has no English labels in it', () => {
  for (const text of flat(GUIDE.zh)) assert.doesNotMatch(text, /[A-Z]{3,}/, text);
});

test('the profit words in the guide are the ones the page uses', () => {
  const zh = JSON.stringify(Object.values(ZH));
  for (const word of ['邊際貢獻', '調整後邊際貢獻', '底線']) assert.ok(zh.includes(word), word);
  assert.ok(SENTENCES.zh.glossItems.some(([t]) => t === '邊際貢獻'));
});

test('Chinese page text no longer shows retired labels', () => {
  const zhText = JSON.stringify(Object.values(ZH)) + JSON.stringify(SENTENCES.zh, (k, v) => (typeof v === 'function' ? v.toString() : v));
  for (const retired of ['UNKNOWN', 'HYPOTHESIS', 'PUBLIC_CLAIM', '淨貢獻', '已知可賺', '規劃毛利', '最低要求', '紙上毛利', '實拿']) {
    assert.ok(!zhText.includes(retired), `still contains ${retired}`);
  }
});

test('every static English text on the page has a Chinese translation', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const body = html.slice(html.indexOf('<body'), html.indexOf('<script type="module"'));
  const texts = [...body.matchAll(/>([^<>]*[A-Za-z][^<>]*)</g)].map((m) => m[1].trim()).filter(Boolean);
  const codes = new Set(['MOQ', 'USD', 'DDP', 'FOB', 'EXW']);
  const missing = texts.filter((t) => !(t in ZH) && !codes.has(t) && !/^USD [\d,.]+$/.test(t) && /[A-Za-z]{3}/.test(t));
  assert.deepEqual(missing, []);
});

test('back link lands on this piece on the portfolio home page', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  assert.ok(!html.includes('#three-questions'));
  assert.ok(html.includes('#trade-profit-navigator'));
});
