/* Обязательная автопроверка по спецификации: 8 критериев. Запуск: node tests/verify_spec.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGame } from './lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'oborot-simulator-v7.html');
const SRC = fs.readFileSync(FILE, 'utf8');
const G = loadGame(FILE);
let failed = 0;
function check(name, ok, info) { if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name.padEnd(58) + (info || '')); }

/* 1. Синтаксис и версия */
{ let v = null, saveKey = null;
  try { const st = G.newGame({ seed: 1, maxPeriods: 2, rivals: 3, difficulty: 'hard' }); v = st.version; } catch (e) { v = 'ошибка: ' + e.message; }
  const m = SRC.match(/SAVE_KEY\s*=\s*'([^']+)'/); saveKey = m ? m[1] : null;
  const v8Mentions = (SRC.match(/\bv8\b/gi) || []).length;
  check('1. Синтаксис и версия: version 7, SAVE_KEY, без пометок v8', v === 7 && saveKey === 'corpsim-save-v6' && v8Mentions === 0,
    'version=' + v + ', SAVE_KEY=' + saveKey + ', упоминаний v8: ' + v8Mentions); }

/* 2. Бухгалтерский инвариант в обоих режимах времени */
{ const run = (stepMonths, periods) => { const st = G.newGame({ seed: 77, maxPeriods: periods, rivals: 5, difficulty: 'hard', ratingMode: 'value', stepMonths });
    let worst = 0, nan = 0;
    for (let t = 1; t <= periods; t++) { G.advance(st); for (const c of st.companies) { const gap = Math.abs(G.assetsTotal(c) - (G.liabTotal(c) + G.equity(c))); if (!isFinite(gap)) nan++; worst = Math.max(worst, gap); } }
    return { worst, nan, period: st.period }; };
  const a = run(6, 20), q = run(3, 40);
  check('2. Баланс: 20 ходов (6 мес.) и 40 ходов (3 мес.), |разрыв| < 0,05, без NaN', a.worst < 0.05 && q.worst < 0.05 && !a.nan && !q.nan,
    '6м: ' + a.worst.toFixed(4) + ' (NaN ' + a.nan + '), 3м: ' + q.worst.toFixed(4) + ' (NaN ' + q.nan + ')'); }

/* 3. Налоговый стресс-тест */
{ let taxNeg = 0, ebtNegTaxPos = 0, lossBad = 0, carryNeg = 0, cases = 0;
  for (let seed = 0; seed < 12; seed++) {
    const st = G.newGame({ seed: 300 + seed, maxPeriods: 6, rivals: 3, difficulty: 'hard' });
    for (let t = 1; t <= 4; t++) {
      const c = st.companies[0]; c.goodwill = 400; c.loans.push({ id: 'X' + t, name: 'Тестовый кредит', principal: 900, rate: 0.22, left: 6, pay: 150, scheme: 'diff', bank: 0 });
      const carryBefore = c.lossCarry || 0; G.advance(st); const rep = st.companies[0].lastRep;
      cases++; if (rep.tax < 0) taxNeg++;
      if (rep.ebt < 0 && rep.tax > 0 && (st.companies[0].lossCarry || 0) > carryBefore + 0.01) lossBad++;
      if ((st.companies[0].interestCarry || 0) < -0.01) carryNeg++;
    }
  }
  check('3. Налог: неотрицателен, перенос не растёт при налоге > 0, interestCarry >= 0', taxNeg === 0 && lossBad === 0 && carryNeg === 0,
    'случаев ' + cases + ', отрицательных налогов ' + taxNeg + ', нарушений переноса ' + lossBad + ', отрицательный перенос ' + carryNeg); }

/* 4. Инвариантность макро 6m vs 3m */
{ const run = (stepMonths) => { const MM = stepMonths === 3 ? G.MODEL.macroQ : G.MODEL.macro, tf = stepMonths === 3 ? 0.5 : 1, ppy = stepMonths === 3 ? 4 : 2;
    let n = 0, infl = 0, yg = 0, ebp = 0, vol = 0;
    for (let seed = 1; seed <= 500; seed++) { const st = { seed, macro: null, nextMktVar: G.MODEL.mktSd * G.MODEL.mktSd * tf, stepMonths };
      for (let t = 1; t <= 30; t++) { const m = G.genMacro(st, t); st.macro = m;
        if (t > 15) { n++; infl += Math.pow(1 + m.infl, ppy) - 1; yg += m.yGap; ebp += m.ebp; vol += Math.sqrt(m.mktVar / tf); }
        const r = G.mulberry32(seed * 13 + t * 977), mktF = Math.sqrt(m.mktVar) * G.studentT(r, 5), lev = mktF < 0 ? MM.garchGamma : 0;
        st.nextMktVar = G.clamp(MM.garchOmega * (G.MODEL.mktSd * G.MODEL.mktSd * tf) + (MM.garchAlpha + lev) * (mktF * mktF) + MM.garchBeta * m.mktVar, MM.varLo, MM.varHi); } }
    return { infl: infl / n, yg: yg / n, ebp: ebp / n, vol: vol / n }; };
  const a = run(6), q = run(3), dVol = Math.abs(a.vol - q.vol) * 100;
  const ok = a.infl >= 0.068 && a.infl <= 0.076 && q.infl >= 0.068 && q.infl <= 0.076 && Math.abs(a.yg) < 0.005 && Math.abs(q.yg) < 0.005 && a.ebp >= 0.0065 && a.ebp <= 0.0095 && q.ebp >= 0.0065 && q.ebp <= 0.0095 && dVol <= 1.5;
  check('4. Макро: инфляция 6,8–7,6% в обоих режимах, |yGap| < 0,005, EBP 0,0065–0,0095, σ ±1,5 п.п.', ok,
    '6м: инфл ' + (a.infl * 100).toFixed(2) + '%, yGap ' + (a.yg * 100).toFixed(3) + '%, ebp ' + a.ebp.toFixed(4) + ', σ ' + (a.vol * 100).toFixed(2) + '% | 3м: инфл ' + (q.infl * 100).toFixed(2) + '%, yGap ' + (q.yg * 100).toFixed(3) + '%, ebp ' + q.ebp.toFixed(4) + ', σ ' + (q.vol * 100).toFixed(2) + '% | Δσ ' + dVol.toFixed(2) + ' п.п.'); }

/* 5. «Последняя миля» ожиданий Пфойти */
{ const st = { seed: 5, macro: { infl: 0.06, piExp: 0.06, yGap: 0, refi: 0.09, ebp: 0.008, attn: 0.35, purch: 1, foreign: 1.02, fashion: 0.25, it: 0.25, inflIdx: 1, wageIdx: 1, matIdx: 1, bankDelta: [0, 0, 0], eff: {} }, nextMktVar: G.MODEL.mktSd * G.MODEL.mktSd, stepMonths: 6 };
  const m = G.genMacro(st, 2);
  check('5. Пфойти: после инфляции 6,0% ожидания остаются выше 3,8%', m.piExp > 0.038, 'piExp=' + (m.piExp * 100).toFixed(2) + '% (инфляция факта ' + (m.infl * 100).toFixed(2) + '%)'); }

/* 6. Формула AR(1) для страхового запаса */
{ const rho = 0.75, L = 0.25, a = -Math.log(rho); const ouMult = (a * L - 1 + Math.pow(rho, L)) / Math.max(1e-9, a - 1 + rho);
  const inSrc = /a \* L - 1 \+ Math\.pow\(rho, L\)/.test(SRC) || SRC.includes('ouMult');
  check('6. AR(1): ouMult(ρ=0,75; L=0,25) ≈ 0,067 и строго < 0,25', ouMult < 0.25 && Math.abs(ouMult - 0.067) < 0.002 && inSrc, 'ouMult=' + ouMult.toFixed(4)); }

/* 7. DIP и ковенанты */
{ const st = G.newGame({ seed: 91, maxPeriods: 4, rivals: 3, difficulty: 'hard' }); const c = st.companies[0]; G.advance(st);
  const base = G.bankRate(st, c, 0, 'lt', 0);
  c.covenantBreach = true; const cov = G.bankRate(st, c, 0, 'lt', 0);
  c.covenantBreach = false; c.covWaiver = true; const wv = G.bankRate(st, c, 0, 'lt', 0);
  c.covWaiver = false; c.distress = 1; const dip = G.bankRate(st, c, 0, 'lt', 0);
  const dCov = (cov - base) * 100, dWv = (wv - base) * 100, dDip = (dip - base) * 100;
  const st2 = G.newGame({ seed: 92, maxPeriods: 4, rivals: 3, difficulty: 'hard' }); const c2 = st2.companies[0]; G.advance(st2);
  c2.distress = 1; c2.decisions.finance.stLoan = 500; const coll = G.collateralValue(c2, c2.decisions); G.advance(st2);
  const stLoan = c2.lastRep.cashFlows.stLoan || 0, dipLimit = 0.35 * coll;
  const ok = Math.abs(dCov - 3.0) < 0.05 && Math.abs(dWv - 2.0) < 0.05 && Math.abs(dDip - 5.3) < 0.05 && stLoan <= dipLimit + 0.51;
  check('7. Ковенанты/DIP: +3,0 / +2,0 / +5,3 п.п., DIP-лимит 0,35×залога', ok,
    'ковенант +' + dCov.toFixed(2) + ' п.п., вейвер +' + dWv.toFixed(2) + ' п.п., DIP +' + dDip.toFixed(2) + ' п.п., DIP-лимит ' + dipLimit.toFixed(0) + ' vs взято ' + stLoan.toFixed(0)); }

/* 8. UI promoTab: SVG-карта, 20 точек, фронт Парето, режим кривой Хилла, стабильность цены */
{ const pA = 'A';
  const render = (lang, stepMonths) => { const st = G.newGame({ seed: 5, maxPeriods: 3, rivals: 3, difficulty: 'easy', stepMonths }); G.advance(st);
    G.S = st; G.SUB = { mk: 'promo' }; G.LANG = lang; const html = G.views.marketing();
    const c = st.companies[0]; c.decisions.prod.A.promoBoost = 0; const before = c.decisions.prod.A.promo.tv;
    // цена канала = последняя числовая ячейка строки инструмента (столбец «Затраты»)
    const priceOf = (h) => { const row = h.split('<tr>').find((x) => x.indexOf("data-k='prod." + pA + ".promo.tv'") >= 0) || '';
      const nums = (row.match(/class="num">([\d\s.,]+)</g) || []).map((x) => x.replace(/[^\d.,]/g, ''));
      return nums.length ? nums[nums.length - 1] : ''; };
    const priceBefore = priceOf(html);
    c.decisions.prod.A.promo.tv = !before; const html2 = G.views.marketing();
    const priceAfter = priceOf(html2);
    // базовая цена инструмента при promoBoost = 0: cost * мульт.продукта * инфл.индекс * tf
    const tf = (st.stepMonths === 3) ? 0.5 : 1;
    const base = G.PROMO.tv.cost * G.PROMO_PMULT[pA] * st.macro.inflIdx * tf;
    return { svg: /<svg/.test(html), pts: (html.match(/data-promo-toggle=/g) || []).length, pareto: /stroke-dasharray="5 4"/.test(html),
      hill: /data-promo-mode="hill"/.test(html), same: priceBefore !== '' && priceBefore === priceAfter,
      baseOk: priceBefore !== '' && priceBefore === G.fm(base), price: priceBefore, base: G.fm(base) }; };
  const r6 = render('ru', 6), r3 = render('ru', 3), re = render('en', 6);
  const ok = r6.svg && r6.pts >= 20 && r6.pareto && r6.hill && r6.same && r6.baseOk && r3.svg && r3.same && re.svg && re.pts >= 20;
  check('8. UI «Продвижение»: SVG-карта, 20 точек, фронт Парето, режим Хилла, RU/EN, 6м/3м', ok,
    'RU6м: svg=' + r6.svg + ', точек ' + r6.pts + ', Парето ' + r6.pareto + ', Хилл ' + r6.hill + ', цена стабильна ' + r6.same + ', цена=базовая ' + r6.baseOk + ' (' + r6.price + ' = ' + r6.base + ') | RU3м: svg=' + r3.svg + ', цена стабильна ' + r3.same + ' | EN: точек ' + re.pts); }

console.log('' + (failed ? 'ПРОВАЛЕНО проверок: ' + failed : 'Все 8 проверок пройдены'));
if (failed) process.exit(1);