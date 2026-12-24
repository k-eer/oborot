// Загрузка игры «Оборот» в Node.js: извлекает <script> из HTML и исполняет его
// с минимальным моком document / window / localStorage. Без внешних зависимостей.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
export const GAME = path.join(ROOT, 'oborot-simulator-v7.html');

const FN = ['newGame', 'genMacro', 'simulate', 'advance', 'forecastPlayer', 'fairValue', 'costOfCapital', 'bankRate', 'buildReport', 'marketPrice',
  'assetsTotal', 'liabTotal', 'equity', 'invValue', 'learnF', 'bassInit', 'bassStep', 'mods', 'newCompany', 'applyStartProduct', 'mulberry32',
  'normCDF', 'normInv', 'stdNorm', 'studentT', 'migrateState', 'promoSpend', 'unitVarCost', 'evalLineProject', 'ltLoanLimit', 'creditLineLimit',
  'overdraftLimit', 'collateralValue', 'holdersReact', 'creditScoreOf', 'computeRating', 'aiDecide', 'aiSmart', 'aiBasic', 'defaultDecisions',
  'defaultPromo', 'DICT', 'DICT_LOWER', 'SIM_DICT', 'NOTE_PATTERNS', 'UNTR', 't', 'tn', 'fmt', 'fm', 'pct', 'MU', 'esc', 'views', 'NAV', 'tabsOf',
  'go', 'render', 'snapDecisions', 'runForecast', 'resetOneShot', 'PROMO', 'PRODUCTS', 'MODEL', 'REAL', 'PKEYS', 'SKEYS', 'TAXES', 'CULTURES',
  'MEASURES', 'DIV_POL', 'CREDIT_POL', 'GLOSSARY', 'SUPPLIERS', 'CONTRACTS', 'modelRows', 'chainList', 'influenceRows', 'card', 'tbl', 'kv',
  'meter', 'icon', 'periodName', 'letter', 'NAME_MAP', 'setPath', 'getPath', 'isBasic', 'closeModal', 'openModal', 'newGameDialog', 'computeAlerts',
  'forecastAccuracy', 'researchResults', 'marketInfo', 'balanceSheet', 'stakeOwners', 'blockerOf', 'controllerOf', 'needStaff', 'serviceLevel',
  'reqCheck', 'matQualityFactor', 'supplierMix', 'measureActive', 'deep', 'sum', 'clamp', 'avg', 'mlOutsideShift', 'mlWeights', 'mlRefAd', 'ML_CLUSTERS', 'ML_REF', 'PROMO_CARRY', 'neutralRate', 'cultureFx', 'wipValue', 'boundsInfo', 'secValue', 'stakesValue', 'equipNet', 'constrValue', 'fgValue', 'arTotal', 'SECURITIES', 'BANK_P', 'WAGE', 'DEPUTIES', 'CHANNELS',
  'CHAN_W', 'PRICE_LIMIT', 'PROMO_PMULT', 'SALES_MEASURES', 'BRAND_TOOLS', 'applyPrefs', 'savePrefs', 'loadPrefs', 'me', 'D', 'boot', 'alertsByView'];
const STATE = ['S', 'FC', 'VIEW', 'PROD', 'SUB', 'LANG', 'PREFS', 'SEC_PX', 'STAKE_PX', 'MODAL'];

export function loadGame(file = GAME) {
  const html = fs.readFileSync(file, 'utf8');
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('В файле не найден <script>');
  const code = m[1];
  const store = new Map();
  const localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, clear: () => store.clear() };
  const noop = () => {};
  const mkEl = () => ({ style: {}, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, removeChild: noop,
    setAttribute: noop, removeAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop, querySelector: () => null,
    querySelectorAll: () => [], remove: noop, focus: noop, blur: noop, click: noop, innerHTML: '', textContent: '', children: [], childNodes: [],
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }), offsetWidth: 0, offsetHeight: 0, scrollIntoView: noop });
  const document = { head: mkEl(), body: mkEl(), documentElement: mkEl(), addEventListener: noop, removeEventListener: noop, createElement: mkEl,
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], activeElement: null, title: '' };
  const window = { document, localStorage, matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }), addEventListener: noop,
    removeEventListener: noop, innerWidth: 1440, innerHeight: 900, scrollY: 0, scrollTo: noop, devicePixelRatio: 1, requestAnimationFrame: (f) => setTimeout(f, 0),
    cancelAnimationFrame: clearTimeout, setTimeout, clearTimeout, Intl, console };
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

// балансовое тождество: активы = обязательства + капитал
export function balanceGap(G, c) { return G.assetsTotal(c) - (G.liabTotal(c) + G.equity(c)); }

// стресс-действия для проверок (применяются к решениям игрока)
export function stress(G, state, kind) {
  const c = state.companies.find((x) => x.isPlayer), d = c.decisions;
  if (kind === 'deposit') { d.finance.dep[1] = { amount: 20, term: 3, periodic: true }; d.finance.depWithdraw = { 0: false, 1: true, 2: false }; }
  else if (kind === 'maShares') { d.ma = { target: 'media', audit: false, wg: false, loanShare: 0, mode: 'shares' }; }
  else if (kind === 'maCash') { d.ma = { target: 'tech', audit: false, wg: false, loanShare: 0.5, mode: 'cash' }; }
  else if (kind === 'buyback') { d.dividends.buyback = 10; }
  else if (kind === 'wip') { d.prod.A.safety.wip = 0.10; }
  else if (kind === 'crisis') { d.premises.buildM2 = 30000; d.premises.rentM2 = 0; d.hr.salary = { wrk: 1.4, eng: 1.4, mgr: 1.4 }; }
  else if (kind === 'ipo') { d.ipo = { go: true, bank: 2, contract: 'best', roadshow: 2, share: 0.2, pMin: 0, pMax: 0, month: 10, extra: 0 }; }
  else if (kind === 'stake') { const o = state.companies.find((x) => !x.isPlayer); if (o) d.stakes[o.id] = { amt: 5, limit: 0 }; }
  else if (kind === 'trade') { d.trade = { s1: 3, s4: 2, b1: 4 }; }
  else if (kind === 'loan') { d.finance.lt = { amount: 60, term: 6, bank: 2, scheme: 'diff' }; d.finance.stLoan = 30; }
  else if (kind === 'line') { d.lineOrder = { product: 'A', size: 1, loanShare: 0.5, bank: 0, lease: false, leaseTerm: 4 }; }
  else if (kind === 'div') { d.dividends.policy = 'fixedSum'; d.dividends.sum = 15; d.dividends.form = 'cash'; }
}
