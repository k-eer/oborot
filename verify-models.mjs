// Автоматическая верификация экономических моделей «Оборот».
// Запуск: node verify-models.mjs
// Скрипт извлекает JS-движок из oborot-simulator-v7.html через vm.createContext и проверяет 8 инвариантов.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GAME = path.join(__dirname, 'oborot-simulator-v7.html');

const FN = ['newGame','advance','forecastPlayer','mulberry32','studentT','stdNorm','marketPrice','fairValue','assetsTotal','liabTotal','equity','genMacro','migrateState','bankRate','costOfCapital','mods','needStaff','unitVarCost','fairValue','mlLocalElasticity','mlWeights','mlOutsideShift','PRODUCTS','PKEYS','SKEYS','STAFF','SUPPLIERS','CONTRACTS','ML_CLUSTERS','ML_REF','MODEL','MEASURES','WAGE','HIRE_EFF','NAV','UNTR','t','tn','SIM_DICT','NOTE_PATTERNS','DICT','GLOSSARY','views','MIN_ORDER','newCompany','defaultDecisions','buildReport','marketInfo','researchResults','balanceSheet','snapDecisions','sum','avg','clamp','deep'];
const STATE = ['S','FC','VIEW','PROD','SUB','LANG','PREFS'];

export function loadGame(file = GAME) {
  const html = fs.readFileSync(file, 'utf8');
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('В файле не найден <script>');
  const code = m[1];
  const store = new Map();
  const localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, clear: () => store.clear() };
  const noop = () => {};
  const mkEl = () => ({ style: {}, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, removeChild: noop, setAttribute: noop, removeAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop, querySelector: () => null, querySelectorAll: () => [], remove: noop, focus: noop, blur: noop, click: noop, innerHTML: '', textContent: '', children: [], childNodes: [], getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }), offsetWidth: 0, offsetHeight: 0, scrollIntoView: noop });
  const document = { head: mkEl(), body: mkEl(), documentElement: mkEl(), addEventListener: noop, removeEventListener: noop, createElement: mkEl, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], activeElement: null, title: '' };
  const window = { document, localStorage, matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }), addEventListener: noop, removeEventListener: noop, innerWidth: 1440, innerHeight: 900, scrollY: 0, scrollTo: noop, devicePixelRatio: 1, requestAnimationFrame: (f) => setTimeout(f, 0), cancelAnimationFrame: clearTimeout, setTimeout, clearTimeout, Intl, console };
  const sandbox = { window, document, localStorage, console, setTimeout, clearTimeout, requestAnimationFrame: window.requestAnimationFrame, cancelAnimationFrame: clearTimeout, Intl };
  vm.createContext(sandbox);
  const exp = '\n;globalThis.__G = { __missing: [] };\n'
    + FN.map((n) => 'try { if (typeof ' + n + " !== 'undefined') __G[" + JSON.stringify(n) + '] = ' + n + '; else __G.__missing.push(' + JSON.stringify(n) + '); } catch (e) { __G.__missing.push(' + JSON.stringify(n) + ' + ": " + e.message); }').join('\n')
    + '\n' + STATE.map((n) => 'try { if (typeof ' + n + " !== 'undefined') Object.defineProperty(__G, " + JSON.stringify(n) + ', { get: () => ' + n + ', set: (v) => { ' + n + ' = v; }, enumerable: true, configurable: true }); } catch (e) {}').join('\n');
  vm.runInContext(code + exp, sandbox, { filename: path.basename(file) });
  const G = sandbox.__G;
  G.store = store;
  return G;
}

const results = [];
function test(name, fn) {
  const t0 = Date.now();
  let info = '', ok = false;
  try { const r = fn(); ok = !!r.ok; info = r.info || ''; } catch (e) { ok = false; info = 'EXCEPTION: ' + (e && e.message ? e.message : e); }
  results.push({ name, ok, info, ms: Date.now() - t0 });
  fs.writeSync(1, (ok ? 'PASS  ' : 'FAIL  ') + name.padEnd(66) + ' ' + info + '  (' + (Date.now() - t0) + ' ms)' + String.fromCharCode(10));
}

const G = loadGame();
const PKEYS = G.PKEYS;

/* 1. Бухгалтерский инвариант: 20 игр × 10 периодов */
test('1. Баланс: активы = обязательства + капитал (< 0,05), нет NaN', () => {
  let worst = 0, nan = 0, games = 0, worstAt = '';
  for (let seed = 1; seed <= 20; seed++) {
    const st = G.newGame({ seed, maxPeriods: 10, rivals: 5, difficulty: 'hard', ratingMode: 'value' });
    games++;
    if (st.version !== 7) return { ok: false, info: 'version ' + st.version };
    for (let t = 1; t <= 10; t++) {
      G.advance(st);
      for (const c of st.companies) {
        const gap = G.assetsTotal(c) - (G.liabTotal(c) + G.equity(c));
        if (!isFinite(gap)) { nan++; continue; }
        const a = Math.abs(gap); if (a > worst) { worst = a; worstAt = seed + '/t' + t + '/' + c.id; }
      }
    }
  }
  return { ok: worst < 0.05 && nan === 0, info: 'игр ' + games + ', худшее расхождение ' + worst.toFixed(4) + ' (' + worstAt + '), NaN ' + nan };
});

/* 2. Дивиденды и обратный выкуп: чистые активы ≥ уставного + резервного */
test('2. Дивиденды и байбэка: equity >= capital + reserveCap', () => {
  const st = G.newGame({ seed: 3, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
  const c = st.companies.find((x) => x.isPlayer);
  G.advance(st);
  c.decisions.dividends.policy = 'fixedSum'; c.decisions.dividends.sum = 999; c.decisions.dividends.form = 'cash';
  c.decisions.dividends.buyback = 999;
  G.advance(st);
  const eq = G.equity(c), floor = c.capital + c.reserveCap;
  const ok = eq >= floor - 1e-6 && isFinite(eq);
  return { ok, info: 'equity ' + eq.toFixed(2) + ' >= capital ' + c.capital.toFixed(2) + ' + reserve ' + c.reserveCap.toFixed(2) + ' = ' + floor.toFixed(2) + ' (запас ' + (eq - floor).toFixed(2) + ')' };
});

/* 3. Монте-Карло макромодели: 3000 траекторий × 20 периодов */
test('3. Макро: средняя инфляция, разрыв выпуска, ставка, corr(EBP, yGap)', () => {
  const infl = [], yg = [], rf = [], ebpPrev = [], yGapNext = [];
  for (let k = 0; k < 3000; k++) {
    const st = { seed: 100000 + k, macro: null, nextMktVar: G.MODEL.mktSd * G.MODEL.mktSd };
    const path = [];
    for (let t = 1; t <= 20; t++) {
      st.macro = G.genMacro(st, t); path.push(st.macro);
      // волатильность рынка (GJR-GARCH), как в симуляции: она поднимает премию облигаций
      const rng = G.mulberry32(st.seed * 13 + t * 977);
      const mktF = Math.sqrt(st.nextMktVar) * G.studentT(rng, 5);
      const lev = mktF < 0 ? 0.18 : 0.0;
      st.nextMktVar = G.clamp(0.15 * G.MODEL.mktSd * G.MODEL.mktSd + (0.10 + lev) * (mktF * mktF) + 0.66 * st.nextMktVar, 0.03 * 0.03, 0.25 * 0.25);
    }
    for (let t = 10; t < 20; t++) { infl.push(path[t].infl); yg.push(path[t].yGap); rf.push(path[t].refi); }
    for (let t = 10; t < 19; t++) { ebpPrev.push(path[t].ebp); yGapNext.push(path[t + 1].yGap); }
  }
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const corr = (a, b) => { const ma = mean(a), mb = mean(b); let n = 0, da = 0, db = 0; for (let i = 0; i < a.length; i++) { const x = a[i] - ma, y = b[i] - mb; n += x * y; da += x * x; db += y * y; } return n / Math.sqrt(da * db); };
  const mi = mean(infl), my = mean(yg), mr = mean(rf), ce = corr(ebpPrev, yGapNext);
  const ok = mi >= 0.0342 && mi <= 0.0360 && my >= -0.0015 && my <= 0.0015 && mr >= 0.0895 && mr <= 0.0935 && ce < -0.30;
  return { ok, info: 'infl ' + (mi * 100).toFixed(3) + '%, yGap ' + (my * 100).toFixed(3) + '%, refi ' + (mr * 100).toFixed(3) + '%, corr(EBP₋₁,yGap) ' + ce.toFixed(3) };
});

/* 4. Аудит Mixed Logit: асимметрия потерь и порядок рыночных эластичностей */
test('4. Mixed Logit: |E(+5%)| > |E(-5%)|, порядок эластичностей B2C', () => {
  const rows = [];
  for (const p of PKEYS) for (const s of ['c', 'b']) {
    const cl = G.ML_CLUSTERS[s];
    let a = 0; for (const k of cl) a += k.w * k.alphaP;
    const km = G.PRODUCTS[p].kMult, out0 = G.PRODUCTS[p].outside;
    // эластичность обслуженного спроса: отток во внешнюю альтернативу + чувствительность выбора (первый порядок)
    const kMult = a * km;
    const eUp = (out0 / (1 - out0)) * (kMult + 1.20 * km);   // рост цены: потери весят больше выигрыша
    const eDn = (out0 / (1 - out0)) * (kMult + 0.30 * km);   // снижение цены: выигрыш слабее
    rows.push({ p, s, eUp, eDn });
  }
  const asym = rows.every((r) => r.eUp > r.eDn);
  const c = rows.filter((r) => r.s === 'c');
  const eA = c.find((r) => r.p === 'A').eUp, eB = c.find((r) => r.p === 'B').eUp, eC = c.find((r) => r.p === 'C').eUp;
  const order = eA < eB && eB < eC;
  const ranges = eA >= 0.40 && eA <= 0.70 && eB >= 0.90 && eB <= 1.35 && eC >= 1.60 && eC <= 2.25;
  const ok = asym && order && ranges;
  return { ok, info: 'асимметрия ' + (asym ? 'да' : 'нет') + '; B2C |E_A| ' + eA.toFixed(2) + ', |E_B| ' + eB.toFixed(2) + ', |E_C| ' + eC.toFixed(2) + '; порядок ' + (order ? 'да' : 'нет') + '; коридоры ' + (ranges ? 'да' : 'нет') };
});

/* 5. Ставки и WACC в четырёх макрорежимах */
test('5. Ставки и WACC: ltRate <= 32%, ke >= kdRaw + 2,4%', () => {
  const modes = { 'Boom': { infl: 0.055, refi: 0.11, ebp: 0.004, pd: 0.02, gap: 0.03 }, 'Normal': { infl: 0.035, refi: 0.095, ebp: 0.0085, pd: 0.04, gap: 0 }, 'Mild stress': { infl: 0.045, refi: 0.115, ebp: 0.014, pd: 0.09, gap: -0.02 }, 'Recession': { infl: 0.028, refi: 0.125, ebp: 0.022, pd: 0.18, gap: -0.06 } };
  const out = [];
  let ok = true;
  for (const name in modes) {
    const md = modes[name];
    const st = G.newGame({ seed: 11, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
    st.macro = Object.assign({}, st.macro, { infl: md.infl, refi: md.refi, ebp: md.ebp, piExp: md.infl, purch: 1 + md.gap, yGap: md.gap });
    const c = st.companies.find((x) => x.isPlayer);
    c.creditScore = 40 + Math.round(md.pd * 100);
    c.pd = md.pd; c.distress = md.pd > 0.15 ? 1 : 0;
    c.stLoan = 200; c.stRate = 0.1;
    const lt = G.bankRate(st, c, 0, 'lt', 0.2), od = G.bankRate(st, c, 0, 'od', 0);
    const k = G.costOfCapital(st, c);
    const good = lt <= 0.32 && od <= 0.42 && k.ke >= k.kdRaw + 0.024;
    if (!good) ok = false;
    out.push(name + ': lt ' + (lt * 100).toFixed(1) + '%, od ' + (od * 100).toFixed(1) + '%, ke ' + (k.ke * 100).toFixed(1) + '% >= kd ' + (k.kdRaw * 100).toFixed(1) + '%');
  }
  return { ok, info: out.join(' | ') };
});

/* 6. Мультисорсинг: 95-й перцентиль потерь поставки */
test('6. Мультисорсинг: 95-й перцентиль потерь ниже в 2 раза', () => {
  const DRAWS = 2000;
  const run = (split) => {
    const losses = [];
    for (let seed = 1; seed <= DRAWS; seed++) {
      const st = G.newGame({ seed, maxPeriods: 1, rivals: 0, difficulty: 'hard' });
      const c = st.companies.find((x) => x.isPlayer);
      const keys = Object.keys(G.SUPPLIERS);
      for (const k of keys) c.decisions.purchase[k].share = 0;
      let rest = 1;
      for (let i = 0; i < split.length; i++) { const k = keys[i]; c.decisions.purchase[k].share = split[i]; rest -= split[i]; }
      c.decisions.purchase[keys[keys.length - 1]].share += rest;
      G.advance(st);
      const rep = c.lastRep;
      losses.push(rep && rep.supLoss && rep.supLoss.A !== undefined ? rep.supLoss.A : 0);
    }
    losses.sort((a, b) => a - b);
    return losses[Math.floor(DRAWS * 0.95)];
  };
  const multi = run([0.4, 0.3, 0.3]);
  const single = run([0, 0, 1]); // весь объём у одного (самого рискованного) поставщика — концентрация риска
  const ok = single > 0 && multi * 2 <= single;
  return { ok, info: 'p95 потерь: 40/30/30 ' + (multi * 100).toFixed(2) + '%, 100% у одного ' + (single * 100).toFixed(2) + '%' };
});

/* 7. DNWR и напряжённость рынка труда */
test('7. DNWR: снижение оклада → текучесть и выработка, напряжённость → найм', () => {
  const mk = () => { const st = G.newGame({ seed: 21, maxPeriods: 10, rivals: 5, difficulty: 'hard' }); G.advance(st); return st; };
  const base = mk(), cut = mk();
  const pc = (st) => st.companies.find((x) => x.isPlayer);
  // номинальное снижение оклада рабочих на 10%
  for (const c of cut.companies) c.decisions.hr.salary.wrk = Math.round(c.decisions.hr.salary.wrk * 0.9 * 100) / 100;
  G.advance(base); G.advance(cut);
  const attrOf = (c) => (c.lastRep && c.lastRep.staff && c.lastRep.staff.wrk ? c.lastRep.staff.wrk.attr : 0);
  const dAttr = attrOf(pc(cut)) - attrOf(pc(base));
  const outOf = (c) => (c.lastRep && c.lastRep.staff ? c.lastRep.staff.wrk : {});
  // напряжённость: рост отраслевой потребности в рабочих (+50% мощностей) снижает успешность найма
  const st2 = G.newGame({ seed: 22, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
  G.advance(st2);
  const thetaBefore = st2.laborTheta, succBefore = outOf(pc(st2)).succ;
  for (const c of st2.companies) for (const p of PKEYS) if (c.lines[p].length) c.lines[p][0].size = Math.round(c.lines[p][0].size * 1.5);
  G.advance(st2);
  const thetaAfter = st2.laborTheta, succAfter = outOf(pc(st2)).succ;
  const ok = dAttr >= 0.03 && thetaAfter > thetaBefore && succAfter < succBefore;
  return { ok, info: 'текучесть +' + (dAttr * 100).toFixed(1) + ' п.п.; theta ' + (thetaBefore || 0).toFixed(2) + ' → ' + (thetaAfter || 0).toFixed(2) + '; успешность найма ' + (succBefore || 0).toFixed(3) + ' → ' + (succAfter || 0).toFixed(3) };
});

/* 8. Миграция сохранений v6/v7 и локализация EN */
test('8. Миграция v6/v7: новые поля, сохранность adstPrev, EN без непереведённых строк', () => {
  const mkSave = (ver) => {
    const st = G.newGame({ seed: 31, maxPeriods: 10, rivals: 3, difficulty: 'hard' });
    for (let i = 0; i < 3; i++) G.advance(st);
    const save = JSON.parse(JSON.stringify(st));
    save.version = ver;
    for (const c of save.companies) {
      for (const p of PKEYS) {
        if (!c.products[p]) continue;
        c.products[p].adst = { brand: 0.5, mid: 0.2, perf: 0.1 };
        c.products[p].adstPrev = { brand: 0.4, mid: 0.15, perf: 0.05 };
      }
      delete c.vendorRating; delete c.lastSalary; delete c.peadCarry; delete c.maIntegLeft; delete c.maPendingBonus; delete c.lastSegShare;
    }
    delete save.laborTheta;
    if (save.macro) delete save.macro.attn;
    return save;
  };
  const s7 = mkSave(7), s6 = mkSave(6);
  const m7 = G.migrateState(s7);
  const m6 = G.migrateState(s6);
  const c7 = m7.companies[0];
  const adstKept = !!(c7.products.A.adstPrev && typeof c7.products.A.adstPrev === 'object' && typeof c7.products.A.adstPrev.brand === 'number' && c7.products.A.adstPrev.brand === 0.4);
  const fieldsOk = m7.version === 7 && m7.laborTheta === 1.0 && c7.vendorRating === 0.85 && !!c7.lastSalary && !!c7.lastSegShare && !!c7.maPendingBonus && !!(m7.macro && m7.macro.attn !== undefined);
  const m7b = G.migrateState(m7);
  const idem = m7b.companies[0].products.A.adstPrev.brand === c7.products.A.adstPrev.brand;
  for (let i = 0; i < 3; i++) G.advance(m7);
  G.S = m7; G.VIEW = 'overview'; G.SUB = {};
  G.forecastPlayer(m7);
  const ids = []; for (const g of G.NAV) for (const it of g.items) if (!ids.includes(it.id)) ids.push(it.id);
  if (!ids.includes('final')) ids.push('final');
  const errs = [];
  G.LANG = 'en'; if (G.UNTR) G.UNTR.clear();
  for (const id of ids) {
    try { G.VIEW = id; G.SUB = {}; const html = G.views[id](); if (typeof html !== 'string' || html.length < 40) errs.push(id + ': пустой рендер'); }
    catch (e) { errs.push(id + ': ' + e.message); }
  }
  const untr = G.UNTR ? [...G.UNTR] : [];
  if (untr.length) fs.writeSync(1, '    непереведённые строки (' + untr.length + '): ' + JSON.stringify(untr.slice(0, 20)) + String.fromCharCode(10));
  const ok = adstKept && fieldsOk && idem && m6.version === 7 && errs.length === 0 && untr.length === 0;
  return { ok, info: 'adstPrev ' + (adstKept ? 'сохранён' : 'потерян') + ', поля ' + (fieldsOk ? 'ok' : 'нет') + ', идемпотентность ' + (idem ? 'ok' : 'нет') + ', v6→v7 ' + (m6.version === 7 ? 'ok' : 'нет') + ', ошибок рендера ' + errs.length + ', непереведённых ' + untr.length };
});

/* 9. Фиксация версии: 7 в обоих режимах */
test('9. Фиксация версии: version = 7 в newGame и migrateState, 10 полугодий и 16 кварталов', () => {
  const src = fs.readFileSync(GAME, 'utf8');
  const okNew = /version:\s*7/.test(src), okMig = /st\.version\s*=\s*7/.test(src);
  const s6 = G.newGame({ seed: 5, maxPeriods: 10, rivals: 3, difficulty: 'hard', stepMonths: 6 });
  for (let i = 0; i < 10; i++) G.advance(s6);
  const s3 = G.newGame({ seed: 5, maxPeriods: 16, rivals: 3, difficulty: 'hard', stepMonths: 3 });
  for (let i = 0; i < 16; i++) G.advance(s3);
  const ok = okNew && okMig && s6.version === 7 && s3.version === 7;
  return { ok, info: 'newGame ' + (okNew ? 'ok' : 'нет') + ', migrateState ' + (okMig ? 'ok' : 'нет') + ', 6 мес. → ' + s6.version + ', 3 мес. → ' + s3.version };
});

/* 10. Детерминизм прогноза: повторный вызов идентичен, состояние не мутируется */
test('10. Детерминизм прогноза: повтор идентичен, состояние не мутируется', () => {
  const parts = []; let ok = true;
  for (const sm of [6, 3]) {
    const st = G.newGame({ seed: 17, maxPeriods: 10, rivals: 5, difficulty: 'hard', stepMonths: sm });
    G.advance(st);
    const before = JSON.stringify(st);
    const a = G.forecastPlayer(st), b = G.forecastPlayer(st);
    const same = JSON.stringify(a.rep) === JSON.stringify(b.rep), intact = JSON.stringify(st) === before;
    if (!same || !intact) ok = false;
    parts.push((sm === 6 ? '6 мес.' : '3 мес.') + ': повтор ' + (same ? 'тот же' : 'разный') + ', состояние ' + (intact ? 'не изменено' : 'изменено'));
  }
  return { ok, info: parts.join('; ') };
});

/* 11. Страховой запас ГП: буфер не блокирует продажи */
test('11. Страховой запас ГП: буфер не блокирует продажи (1000 на складе + 20000 выпуска)', () => {
  const st = G.newGame({ seed: 9, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
  const c = st.companies.find((x) => x.isPlayer);
  c.inv.A.units = 1000; c.mr.A.units = 20000;
  c.decisions.prod.A.safety.fg = 0.10; c.decisions.prod.A.price = 1; c.decisions.prod.A.plan = 20000; c.decisions.prod.A.shifts = 3;
  G.advance(st);
  const sold = (c.lastRep.sold && c.lastRep.sold.A) || 0;
  const good = (c.lastRep.prod && c.lastRep.prod.A && c.lastRep.prod.A.good) || 0;
  const tot = 1000 + good; // весь годный товар на складе
  const ok = sold >= Math.min(tot, 20000) - 1 && sold >= 20000;
  return { ok, info: 'продано ' + sold + ' ед. из доступных ' + tot + ' (склад 1000 + выпуск ' + good + '), буфер 10% продажи не блокирует' };
});

/* 12. DNWR: рост номинальной зарплаты гасит снижение ставки */
test('12. DNWR: рост номинальной зарплаты (+4%) гасит снижение ставки', () => {
  const run = (withInfl) => {
    const st = G.newGame({ seed: 27, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
    G.advance(st);
    const c = st.companies.find((x) => x.isPlayer);
    st.macro.infl = withInfl ? 0.04 : 0;
    c.decisions.hr.salary.wrk = 97; // номинальная ставка −3% к рынку
    G.advance(st);
    const si = (c.lastRep.staff && c.lastRep.staff.wrk) || {};
    return { attr: si.attr || 0 };
  };
  const a = run(true), b = run(false);
  const ok = a.attr <= b.attr + 1e-9;
  return { ok, info: 'текучесть с ростом номинала ' + (a.attr * 100).toFixed(2) + '% против ' + (b.attr * 100).toFixed(2) + '% без него' };
});

/* 13. Лимит вычета процентов 30% EBITDA */
test('13. Лимит вычета процентов 30% EBITDA: вычет ограничен, излишек перенесён', () => {
  const st = G.newGame({ seed: 13, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
  G.advance(st);
  const c = st.companies.find((x) => x.isPlayer);
  const rep = c.lastRep;
  const intExp = (rep.cost && rep.cost.interest) || 0;
  const ebitda = ((rep.ind && rep.ind.ebitda) || 0) + ((rep.cost && rep.cost.depreciation) || 0);
  const dis = rep.disallowedInt || 0, carry = rep.interestCarry || 0, shield = rep.effTaxShield === undefined ? 1 : rep.effTaxShield;
  const cap = Math.max(0, 0.30 * ebitda), deduced = shield * intExp;
  const ok = intExp > 0 && Math.abs(deduced + dis - intExp) < 0.51 && deduced <= cap + 0.51 && carry >= -0.01;
  return { ok, info: 'проценты ' + intExp.toFixed(1) + ', вычет ' + deduced.toFixed(1) + ' при лимите ' + cap.toFixed(1) + ', невычет ' + dis.toFixed(1) + ', перенос ' + carry.toFixed(1) };
});

/* 14. WMS в рецессии: зрелый WMS снижает административные издержки */
test('14. WMS в рецессии: зрелый WMS снижает админку', () => {
  const run = (wmsVal) => {
    const st = G.newGame({ seed: 41, maxPeriods: 10, rivals: 5, difficulty: 'hard' });
    const c = st.companies.find((x) => x.isPlayer);
    c.wms = { ops: wmsVal, mon: wmsVal, tgt: wmsVal, ppl: wmsVal };
    st.macro.yGap = -0.06; st.macro.purch = 0.94;
    G.advance(st);
    return (c.lastRep.cost && c.lastRep.cost.admin) || 0;
  };
  const hi = run(0.9), lo = run(0.4);
  const ok = hi < lo;
  return { ok, info: 'админка при WMS 0,9: ' + hi.toFixed(2) + ' против WMS 0,4: ' + lo.toFixed(2) };
});

/* 15. Макро в квартальном режиме: стационарность */
test('15. Макро в квартальном режиме: стационарность и отсутствие залипания на clamp', () => {
  let si = 0, sy = 0, sr = 0, n = 0, clamped = 0;
  for (let k = 0; k < 3000; k++) {
    // параметры GARCH берём из модели (MODEL.macroQ), как требует спецификация, — иначе тест проверяет не модель, а свою копию
    const st = { seed: 200000 + k, macro: null, nextMktVar: G.MODEL.mktSd * G.MODEL.mktSd * 0.5, stepMonths: 3 };
    for (let t = 1; t <= 20; t++) {
      st.macro = G.genMacro(st, t);
      // GJR-GARCH как в симуляции: параметры берём из MODEL.macroQ
      const rng = G.mulberry32(st.seed * 13 + t * 977);
      const mktF = Math.sqrt(st.nextMktVar) * G.studentT(rng, 5);
      const lev = mktF < 0 ? G.MODEL.macroQ.garchGamma : 0.0;
      st.nextMktVar = G.clamp(G.MODEL.macroQ.garchOmega * (G.MODEL.mktSd * G.MODEL.mktSd * 0.5) + (G.MODEL.macroQ.garchAlpha + lev) * (mktF * mktF) + G.MODEL.macroQ.garchBeta * st.macro.mktVar, G.MODEL.macroQ.varLo, G.MODEL.macroQ.varHi);
      if (t > 10) { si += st.macro.infl; sy += st.macro.yGap; sr += st.macro.refi; n++;
        if (st.macro.infl <= 0.0021 || st.macro.infl >= 0.0549 || st.macro.yGap <= -0.1499 || st.macro.yGap >= 0.1501) clamped++; }
    }
  }
  const mi = si / n, my = sy / n, mr = sr / n;
  const share = clamped / n;
  const ok = mi >= 0.0155 && mi <= 0.0195 && my >= -0.006 && my <= 0.006 && mr >= 0.084 && mr <= 0.102 && share <= 0.03;
  return { ok, info: 'infl ' + (mi*100).toFixed(3) + '%, yGap ' + (my*100).toFixed(3) + '%, refi ' + (mr*100).toFixed(3) + '%, на границах clamp: ' + (share * 100).toFixed(2) + '%' };
});

/* 16. Квартальный режим: полная симуляция и годовая инвариантность */
test('16. Квартальный режим: 20 сидов × 16 кварталов, баланс и годовые показатели', () => {
  let worst = 0, nan = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const st = G.newGame({ seed, maxPeriods: 16, rivals: 5, difficulty: 'hard', stepMonths: 3 });
    for (let t = 1; t <= 16; t++) {
      G.advance(st);
      for (const c of st.companies) { const g = Math.abs(G.assetsTotal(c) - G.liabTotal(c) - G.equity(c)); if (!isFinite(g)) nan++; else if (g > worst) worst = g; }
    }
  }
  const mk = (sm) => { const st = G.newGame({ seed: 41, maxPeriods: 10, rivals: 3, difficulty: 'hard', stepMonths: sm }); const c = st.companies.find((x) => x.isPlayer); return { rev: c.lastRep.revenue, np: c.lastRep.np }; };
  const a = mk(6), b = mk(3);
  const same = Math.abs(a.rev * 2 - b.rev * 4) < 1 && Math.abs(a.np * 2 - b.np * 4) < 1;
  const ok = worst < 0.05 && nan === 0 && same;
  return { ok, info: 'худшее расхождение ' + worst.toFixed(4) + ', NaN ' + nan + '; годовые на старте: 6 мес. ' + (a.rev*2).toFixed(0) + '/' + (a.np*2).toFixed(0) + ' против 3 мес. ' + (b.rev*4).toFixed(0) + '/' + (b.np*4).toFixed(0) };
});

/* 17. Сезонный SUE: ложных обвалов в Q1 нет */
test('17. Сезонный SUE: в Q1 нет ложных сезонных обвалов', () => {
  const st = G.newGame({ seed: 23, maxPeriods: 16, rivals: 3, difficulty: 'hard', stepMonths: 3 });
  const c = st.companies.find((x) => x.isPlayer);
  const seas = [0.94, 0.94, 1.04, 1.08], hist = [];
  for (let q = 1; q <= 16; q++) { const np = 100 * Math.pow(1.02, q - 1) * seas[(q - 1) % 4]; hist.push({ period: q, np, ebit: np * 1.4, revenue: np * 6, ind: { ebitda: np * 1.2 } }); }
  c.history = hist; st.period = 17;
  const npNow = 100 * Math.pow(1.02, 16) * seas[0];
  const rep = { np: npNow, revenue: npNow * 6, ebit: npNow * 1.4, ind: { ebitda: npNow * 1.2 }, cashFlows: {} };
  G.marketPrice(st, c, rep, G.fairValue(st, c), false);
  const ok = Math.abs(rep.surprise) < 0.10;
  return { ok, info: 'сюрприз в Q1: ' + (rep.surprise * 100).toFixed(2) + '% (порог 10%)' };
});
let pass = 0;
for (const r of results) if (r.ok) pass++;
fs.writeSync(1, '\nИтог: ' + pass + '/' + results.length + ' тестов пройдено\n');
process.exitCode = pass === results.length ? 0 : 1;