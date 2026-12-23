// Simmer: a slow cooker kitchen for one household. Kept on the phone, and shared between the family's phones.
// The page's other files are loaded with the same version stamp as this one, so a phone never mixes old and new.
const V = new URL(import.meta.url).search;
const { CATALOG, RECIPES, SECTIONS, PRICED, PRICED_ON, WM, SIZE, SIDES } = await import('./data.js' + V);
const { READER_URL } = await import('./config.js' + V);
const { dish, food, clipOf, LOOKS, ICON } = await import('./art.js' + V);

const KEY = 'simmer.v2';
const API = READER_URL.replace(/\/$/, '');
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n.toFixed(2);
const cat = id => { const c = CATALOG[id]; return { id, name: c[0], section: c[1], w: c[2], i: c[3], buy: c[4], staple: !!c[5] }; };
const recipe = id => RECIPES.find(r => r.id === id);
// Every dinner, slow cooker and Wonder Oven. dinners(true) is only the Wonder Oven ones, dinners(false) only the slow cooker.
const allDinners = () => RECIPES.filter(r => !r.kind && !r.idea);
const dinners = (oven = false) => allDinners().filter(r => !!r.oven === oven);
const vessel = r => (r && r.oven ? 'oven' : 'pot');
const ovenSet = r => `${r.mode}, ${r.temp}°F, ${r.mins} minutes${r.steam ? ', with steam' : ''}`;
const sideOf = id => SIDES.find(x => x.id === id);
const any = id => recipe(id) || sideOf(id);
// A dish shows the family's own photo when they have taken one, otherwise its rendered picture.
const pic = (r, big = false) => state.photos?.[r.id] && API && !r.idea
  ? `<img class="dish own" src="${API}/photo/${state.house}/${r.id}?v=${state.photos[r.id]}" alt="" ${big ? '' : 'loading="lazy"'}>`
  : dish(r.id, r.look, !!r.oven, big);
const KID = 'Cason';
// ---------------------------------------------------------------- motion
// Movement that says what just happened: a new screen slides in, nights that were just planned glow, steam rises
// while dinner cooks. Entrances play once (the class comes off again), so the minute-by-minute redraw stays still.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let enterTimer;
let lastTab = 'home';
const TAB_ORDER = ['home', 'recipes', 'oven', 'kitchen', 'list'];
const seen = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' }) : null;
function enter() {
  const v = document.querySelector('#view'); if (!v || calm()) return;
  const dir = TAB_ORDER.indexOf(tab) - TAB_ORDER.indexOf(lastTab); lastTab = tab;
  v.classList.remove('enter', 'from-r', 'from-l'); void v.offsetWidth; v.classList.add('enter'); if (dir) v.classList.add(dir > 0 ? 'from-r' : 'from-l');
  countUp(v);
  // Dishes further down are set on the table as they scroll into view.
  if (seen) v.querySelectorAll('.cards > li').forEach(li => { if (li.getBoundingClientRect().top > innerHeight * 0.92) { li.classList.add('rv'); seen.observe(li); } });
  clearTimeout(enterTimer); enterTimer = setTimeout(() => v.classList.remove('enter'), 900);
}
// Numbers marked data-count run up from zero to their value.
function countUp(root) {
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = Number(el.dataset.count), suf = el.dataset.suffix || '', t0 = performance.now(), dur = 900;
    if (!Number.isFinite(to)) return;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0' + suf; requestAnimationFrame(step);
  });
}
const justSet = new Set(); let justTimer;
function justPlanned(...keys) {
  for (const k of keys) justSet.add(k);
  clearTimeout(justTimer); justTimer = setTimeout(() => { justSet.clear(); document.querySelectorAll('.just').forEach(x => x.classList.remove('just')); }, 2200);
}
function pop(els) { els.forEach((x, n) => { x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop', 'p' + Math.min(n, 4)); }); }
const SPECIAL = { '@leftovers': 'Leftovers', '@out': 'Eating out' }; // nights with nothing to cook
const soft = n => /^(Sunday|Greek|Tuscan|Italian|French|Thai|Mexican|Cuban|Korean)\b/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1); // mid-sentence
const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);

// ---------------------------------------------------------------- dates and times

const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dayKey(new Date());
const addDays = (key, n) => { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d); };
// The next two weeks, starting today. Most of the app looks at the first seven days; the planner can look at both weeks.
function days(n = 14) {
  const out = [];
  for (let i = 0; i < n; i++) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); out.push({ key: dayKey(d), date: d, i }); }
  return out;
}
const week = () => days(7);
const wd = (d, len) => d.date.toLocaleDateString('en-US', { weekday: len });
const dayName = d => d.i === 0 ? 'Tonight' : d.i === 1 ? 'Tomorrow' : d.i < 7 ? wd(d, 'long') : d.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const dayShort = d => d.i === 0 ? 'Tonight' : d.i < 7 ? wd(d, 'short') : `${wd(d, 'short')} ${d.date.getDate()}`;
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 2 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'day' : 'days'} ago`; };
const clock = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
function dinnerAt() {
  const [h, m] = (state.dinner || '17:30').split(':').map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0); return d;
}

// ---------------------------------------------------------------- state

const SHARED = ['have', 'extra', 'plan', 'prep', 'stash', 'packs', 'prices', 'dinner', 'cooking', 'mine', 'items', 'rot', 'rate', 'kid', 'notes', 'last', 'log', 'low', 'photos', 'left', 'todo', 'acts', 'alerts', 'thaws', 'brief', 'briefs', 'nudges', 'sides', 'sidecook', 'sizes', 'people', 'fridge', 'hot', 'updatedAt'];
function newCode() {
  const a = new Uint8Array(20); crypto.getRandomValues(a);
  return [...a].map(n => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join('');
}
function fresh() {
  const have = {};
  for (const id in CATALOG) if (CATALOG[id][5]) have[id] = true; // the spice shelf starts stocked
  return { have, extra: [], plan: {}, prep: [], stash: {}, packs: {}, mine: [], items: {}, rot: {}, rate: {}, kid: {}, notes: {}, last: null, log: [], low: {}, left: {}, todo: [], acts: [], photos: {}, alerts: {}, thaws: {}, brief: '07:00', briefs: {}, nudges: [], prices: {}, dinner: '17:30', cooking: null, sides: {}, sidecook: null, sizes: {}, people: 0, fridge: {}, hot: {}, house: newCode(), updatedAt: 0 };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.have) return { ...fresh(), ...s };
    const old = JSON.parse(localStorage.getItem('simmer.v1')); // the first version kept a plain list of meals
    if (old && old.have) {
      const plan = {}; const days = week();
      (old.week || []).slice(0, 7).forEach((id, n) => { plan[days[n].key] = id; });
      return { ...fresh(), have: old.have, extra: old.extra || [], prices: old.prices || {}, plan, updatedAt: 1 };
    }
  } catch { /* storage can be unavailable; start a fresh kitchen */ }
  return fresh();
}
let state = { dinner: '17:30' };
state = load();
// Recipes the family kept (state.mine) and ideas being looked at join the built-in ones, with any new ingredients.
let ideas = [];
function hydrate() {
  for (let i = RECIPES.length - 1; i >= 0; i--) if (RECIPES[i].mine || RECIPES[i].idea) RECIPES.splice(i, 1);
  for (const id of Object.keys(CATALOG)) if (id.startsWith('x_')) delete CATALOG[id];
  const addItems = items => { for (const [id, v] of Object.entries(items || {})) if (id.startsWith('x_') && Array.isArray(v) && v.length >= 5) CATALOG[id] = v.slice(0, 5); };
  const fin = n => n === undefined || Number.isFinite(n);
  const ok = r => r && /^[a-z0-9_-]{1,80}$/.test(String(r.id)) && typeof r.name === 'string' && Array.isArray(r.ings) && Array.isArray(r.steps) && fin(r.hours) && fin(r.serves) && fin(r.protein)
    && r.ings.every(g => Array.isArray(g) && CATALOG[g[0]] && (g[2] === undefined || Number.isFinite(g[2]))) && !RECIPES.some(x => x.id === r.id);
  addItems(state.items);
  for (const it of ideas) addItems(it.items);
  for (const r of state.mine || []) if (ok(r)) RECIPES.push({ ...r, mine: true, idea: false });
  for (const it of ideas) if (ok(it.recipe)) RECIPES.push({ ...it.recipe, idea: true });
}
function tidy() {
  for (const k of ['plan', 'stash', 'packs', 'items', 'rot', 'rate', 'kid', 'notes', 'low', 'photos', 'briefs', 'left', 'alerts', 'thaws', 'prices', 'have', 'sides', 'sizes', 'fridge', 'hot']) if (!state[k] || typeof state[k] !== 'object' || Array.isArray(state[k])) state[k] = {};
  state.extra = (Array.isArray(state.extra) ? state.extra : []).filter(t => typeof t === 'string');
  state.acts = (Array.isArray(state.acts) ? state.acts : []).filter(a => a && Number.isFinite(a.t) && typeof a.m === 'string').sort((a, b) => a.t - b.t).slice(-40);
  if (!Array.isArray(state.mine)) state.mine = [];
  if (!Array.isArray(state.log)) state.log = [];
  state.todo = (Array.isArray(state.todo) ? state.todo : []).filter(t => typeof t === 'string').slice(0, 60);
  hydrate();
  const real = id => { const r = recipe(id); return r && !r.idea ? r : null; };
  for (const k of Object.keys(state.plan)) if (k < today() || recipe(state.plan[k])?.idea) delete state.plan[k];
  for (const k of Object.keys(state.left)) if (state.plan[k] !== '@leftovers' || !real(state.left[k])) delete state.left[k];
  for (const k of Object.keys(state.thaws)) if (state.plan[k.slice(0, 10)] !== k.slice(11)) delete state.thaws[k];
  state.prep = [...new Set((Array.isArray(state.prep) ? state.prep : []).filter(id => typeof id === 'string' && !recipe(id)?.idea))];
  for (const id of Object.keys(state.packs)) if (!/^\d{4}-\d\d-\d\d$/.test(String(state.packs[id])) || (recipe(id) && !recipe(id).pack)) delete state.packs[id];
  for (const k of Object.keys(state.photos)) state.photos[k] = Number(state.photos[k]) || 0;
  for (const id of Object.keys(state.stash)) if (!/^\d{4}-\d\d-\d\d$/.test(String(state.stash[id]))) delete state.stash[id];
  if (state.cooking && (!Number.isFinite(state.cooking.start) || dayKey(new Date(state.cooking.start)) < today())) state.cooking = null; // yesterday's pot is over
  const sc = state.sidecook; if (sc && (!sideOf(sc.id) || !Number.isFinite(sc.start) || Date.now() - sc.start > 4 * 36e5)) state.sidecook = null;
  // A side goes with a slow cooker dinner: it leaves with the night, or when the night is given to something else.
  for (const k of Object.keys(state.sides)) { const r = real(state.plan[k]); if (k < today() || !sideOf(state.sides[k]) || !r || r.oven) delete state.sides[k]; }
  for (const [k, n] of Object.entries(state.sizes)) if (![0.5, 1.5].includes(n)) delete state.sizes[k];
  for (const [k, f] of Object.entries(state.fridge)) if (!f || !/^\d{4}-\d\d-\d\d$/.test(String(f.day)) || !(f.n > 0) || f.day < addDays(today(), -6)) delete state.fridge[k];
  if (!(state.people >= 1 && state.people <= 12)) state.people = 0;
}
tidy();

const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* still works for this visit */ } };
let pushTimer;
function save() {
  state.updatedAt = Math.max(Date.now(), (state.base || 0) + 1);
  state.briefs = briefs();
  state.nudges = nudges();
  keep();
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, 700);
}

// ---------------------------------------------------------------- sharing between phones

// What this phone last knew the server had (kept on this phone only). A save is refused if someone else saved since.
const shared = () => ({ ...Object.fromEntries(SHARED.map(k => [k, state[k]])), base: state.base || 0 });
// A copy of the kitchen as the server last had it. When both phones change things at the same time, or one was out of
// signal in the store, their changes are combined entry by entry instead of one phone's work being dropped.
let baseDoc = null;
try { baseDoc = JSON.parse(localStorage.getItem('simmer.base')); } catch { /* none yet */ }
const keepBase = doc => {
  const text = JSON.stringify(doc);
  baseDoc = JSON.parse(text); // its own copy, so later changes on this phone do not alter it
  try { localStorage.setItem('simmer.base', text); } catch { /* no room: sharing still works */ }
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const WHOLE = ['cooking', 'last', 'dinner', 'brief', 'sidecook', 'people']; // settings that change as one piece
function combine(mine, base, theirs) {
  const out = {};
  for (const k of SHARED) {
    if (['updatedAt', 'briefs', 'nudges'].includes(k)) continue;
    const l = mine[k], b = base ? base[k] : undefined, r = theirs[k];
    if (r === undefined || same(r, b)) { out[k] = l; continue; }   // only this phone changed it
    if (same(l, b)) { out[k] = r; continue; }                      // only the other phone changed it
    if (Array.isArray(l) && Array.isArray(r)) {                    // a list both changed: additions from both, minus what either removed
      const id = x => JSON.stringify(x), B = new Set((Array.isArray(b) ? b : []).map(id)), L = new Set(l.map(id)), R = new Set(r.map(id));
      out[k] = [...r.filter(x => L.has(id(x)) || !B.has(id(x))), ...l.filter(x => !R.has(id(x)) && !B.has(id(x)))];
      if (k === 'acts') out[k].sort((x, y) => x.t - y.t);
      if (k === 'log') out[k].sort((x, y) => (x.day < y.day ? -1 : x.day > y.day ? 1 : 0));
    } else if (!WHOLE.includes(k) && l && r && typeof l === 'object' && typeof r === 'object' && !Array.isArray(l) && !Array.isArray(r)) {
      const o = { ...r }, bb = b && typeof b === 'object' ? b : {};  // a set of entries both changed: this phone's own changes win, entry by entry
      for (const e of new Set([...Object.keys(l), ...Object.keys(bb)])) {
        if (same(l[e], bb[e])) continue;
        if (e in l) o[e] = l[e]; else delete o[e];
      }
      out[k] = o;
    } else out[k] = l;                                             // one setting changed on both: this phone's stands
  }
  return out;
}
const actKeys = () => new Set(state.acts.map(a => `${a.t}:${a.w}:${a.n || 1}`));
// Says what the other phone just did, when there is something to say.
function announce(seen, fallback) {
  const a = [...state.acts].reverse().find(x => !seen.has(`${x.t}:${x.w}:${x.n || 1}`) && (x.w || '') !== who);
  if (a) toast(`${a.w || 'The other phone'} ${actText(a)}`);
  else if (fallback) toast('Updated from the other phone');
}
function adopt(doc) {
  if (doc.gone) { retired = true; return toast('This kitchen\'s link was replaced. Ask for the new link and paste it under Add another phone.'); }
  for (const k of SHARED) if (k in doc) state[k] = doc[k];
  state.base = doc.updatedAt || 0;
  keepBase(doc);
  tidy();
  keep();
  if ($('#sheet').hidden && !typing()) render(); else stale = true;
}
// The server has a newer kitchen than this phone last saw. Returns true when this phone still has changes to send back.
function take(doc) {
  if (doc.gone) { adopt(doc); return false; }
  const seen = actKeys();
  const dirty = !!state.base && state.updatedAt > state.base;      // this phone changed something the server has not seen
  if (!dirty || !baseDoc) { adopt(doc); announce(seen, dirty); return false; }
  const merged = combine(state, baseDoc, doc);
  for (const k of Object.keys(merged)) state[k] = merged[k];
  state.base = doc.updatedAt || 0;
  keepBase(doc);
  tidy();
  state.updatedAt = Math.max(Date.now(), state.base + 1);
  state.briefs = briefs(); state.nudges = nudges();
  keep();
  if ($('#sheet').hidden && !typing()) render(); else stale = true;
  announce(seen, false);
  return true;
}
const typing = () => ['extra', 'todo', 'noteText', 'ownText', 'ownLink', 'whoName', 'find'].includes(document.activeElement?.id) || !!document.activeElement?.closest?.('#editForm');
let firstPull = null, movedFrom = '', retired = false;
async function push(again = 0) {
  if (!API || retired) return false;
  try {
    if (firstPull) await firstPull; // never save over the server before having looked at it once
    const sent = shared();
    const r = await fetch(`${API}/house/${state.house}${movedFrom ? '?from=' + movedFrom : ''}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(sent) });
    const d = await r.json();
    if (d && d.newer) { if (take(d.newer) && again < 2) return push(again + 1); return true; }
    if (d && d.ok) { state.base = sent.updatedAt; delete sent.base; keepBase(sent); movedFrom = ''; keep(); return true; }
    if (d && d.error && (r.status === 400 || r.status === 429)) toast(d.error);
  } catch { /* offline: this phone keeps its copy and tries again on the next change or when the signal is back */ }
  return false;
}
async function pull() {
  if (!API) return;
  try {
    const doc = await (await fetch(`${API}/house/${state.house}`)).json();
    retired = !!(doc && doc.gone);
    if (retired) return adopt(doc);
    if (doc && doc.updatedAt > (state.base || 0)) { if (take(doc)) { firstPull = null; await push(); } }
    else if (!doc || state.updatedAt > (state.base || 0)) { firstPull = null; await push(); }
  } catch { /* offline */ }
}
const joined = location.hash.match(/house=([a-z0-9]{16,32})/);
if (joined && joined[1] !== state.house) { state.house = joined[1]; state.updatedAt = 0; state.base = 0; keep(); }
if (joined) history.replaceState(null, '', location.pathname);

// Whose phone this is (kept on this phone only), so the list of recent changes can say who did what.
let who = '';
try { who = (localStorage.getItem('simmer.who') || '').slice(0, 20); } catch { /* no storage */ }
// Adds a line to the kitchen's recent changes. A run of the same small change (ticking things off) is kept as one line with a count.
function note(msg, key = '') {
  const t = Date.now(), last = state.acts[state.acts.length - 1];
  if (key && last && last.k === key && (last.w || '') === who && t - last.t < 15 * 60000) { last.n = (last.n || 1) + 1; last.t = t; last.m = msg; }
  else state.acts.push({ t, w: who, m: msg, ...(key ? { k: key } : {}) });
  state.acts = state.acts.slice(-40);
}
const actText = a => String(a.m).replace('#', a.n > 1 ? `${a.n} things` : '1 thing');

let tab = 'home';
let filter = 'all';
let canWrite = false; // the recipe writer is only offered once the server says it is switched on

// ---------------------------------------------------------------- cooking times

const MIN = 60000, HOUR = 36e5;
// Slow cooker on high: Crock-Pot's own figures are 8 hours on low = 4 on high, 9 = 5, 7 = 3. Shorter cooks take about half.
// Roasts that are done at 145°F after 3 or 4 hours on low are not offered on high, where they would overshoot.
const highHours = r => (!r || r.oven || r.kind || !(r.hours >= 5) ? 0 : r.hours >= 8 ? r.hours - 4 : Math.max(3, Math.ceil(r.hours) / 2));
const onHigh = r => !!state.hot[r.id] && highHours(r) > 0;
const hrs = n => `${n} ${n === 1 ? 'hour' : 'hours'}`;
// From the food going in to dinner being ready.
const cookMs = (r, high = onHigh(r)) => (r.oven && r.mins ? r.mins * MIN : (high && highHours(r) ? highHours(r) : r.hours) * HOUR);
// From starting on it to dinner being ready. The oven heats while the food is being got ready, so the longer of the two counts.
const leadMs = (r, high = onHigh(r)) => (r.oven && r.mins ? cookMs(r) + Math.max(5, r.prep || 5) * MIN : cookMs(r, high));
const cookEnd = c => c.start + cookMs(any(c.id), !!c.high);
// What has to happen partway through the oven time. A family recipe without its own times gets one at the halfway point.
const cuesOf = r => (!r.oven || !r.mins ? [] : Array.isArray(r.cues) && r.cues.length ? r.cues.filter(c => c[0] < r.mins)
  : /\b(turn|flip|stir|shake|toss|swap)\w*\b[^.]*\b(half|once|over|partway)/i.test((r.steps || []).join(' ')) ? [[Math.round(r.mins / 2), 'Turn or stir it.']] : []);
const sideCooking = () => (state.sidecook && sideOf(state.sidecook.id) ? state.sidecook : null);
const sideTonight = () => sideOf(sideCooking()?.id || state.sides[today()]);
// Everything in the oven right now, with what happens next in each.
const ovensOn = () => [cookingNow(), sideCooking()].filter(Boolean).map(c => ({ c, r: any(c.id) })).filter(x => x.r.oven && x.r.mins);
const eventsOf = ({ c, r }) => [...cuesOf(r).map(([m, t]) => ({ at: c.start + m * MIN, t, key: `${c.start}:${m}`, r })), { at: cookEnd(c), t: r.side ? `Take the ${soft(r.name)} out.` : `Check the ${soft(r.name)}. It should be done.`, key: `${c.start}:end`, end: true, r }];

// How much this family eats in a night, counting a toddler as half. Used for batch sizes and leftovers.
const eats = () => state.people || 2.5;
const size = r => (r.kind || r.side ? 1 : state.sizes[r.id] || 1);
const servings = r => Math.max(1, Math.round((r.serves || 4) * size(r)));
const over = r => Math.max(0, servings(r) - eats()); // servings left once everyone has eaten
const FRACTIONS = [[0, ''], [0.25, '1/4'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [0.75, '3/4'], [1, '']];
// "2 cans, drained" at half is "1 can, drained"; "3 lb" at one and a half is "4.5 lb".
function resize(text, k) {
  if (k === 1) return text;
  return String(text).replace(/(\d+ \d\/\d|\d+\/\d|\d+(?:\.\d+)?)(?!\s*(?:-?inch|°|\/))(\s+(?:to )?)?(lb|cans?|cups?|cloves?|jars?|bags?|slices?)?\b/g, (whole, num, gap, unit) => {
    const n = num.split(' ').reduce((t, p) => t + (p.includes('/') ? p.split('/')[0] / p.split('/')[1] : +p), 0) * k;
    if (unit === 'lb') return `${Math.round(n * 10) / 10}${gap || ' '}lb`;
    let base = Math.floor(n + 1e-9); const near = FRACTIONS.reduce((a, b) => (Math.abs(b[0] - (n - base)) < Math.abs(a[0] - (n - base)) ? b : a)); if (near[0] === 1) base++;
    const said = `${base || (near[1] ? '' : '0')}${base && near[1] ? ' ' : ''}${near[1]}`;
    return `${said}${gap || ''}${unit ? unit.replace(/s$/, '') + (n > 1.01 ? 's' : '') : ''}`;
  });
}
// The vegetables a slow cooker dinner already has. Without one, Simmer offers a side for the oven.
const VEG = new Set(['carrots', 'spinach', 'bellPeppers', 'greenBeans', 'broccoli', 'sweetPotatoes', 'frozenCorn']);
const wantsSide = r => !!r && !r.oven && !r.kind && !r.ings.some(([id]) => VEG.has(id));
function bestSides(r) {
  const inIt = new Set(r.ings.map(g => g[0])), used = Object.values(state.sides);
  return SIDES.filter(x => !inIt.has(x.ings[0][0])).map(x => ({ x, k: x.ings.filter(([id]) => !state.have[id]).length + used.filter(u => u === x.id).length * 2 + (VEG.has(x.ings[0][0]) ? 0 : 1) })).sort((a, b) => a.k - b.k).map(o => o.x);
}

// ---------------------------------------------------------------- sums

// A price paid on a receipt beats the catalog. For Ingles, once a few receipts are in, the remaining estimates follow
// what this family's own receipts show Ingles charging compared with Walmart.
const fromReceipt = (id, store) => state.prices[id]?.[store] != null;
function inglesGap() {
  const gaps = Object.entries(state.prices).filter(([id, p]) => CATALOG[id] && p && p.i > 0).map(([id, p]) => p.i / (p.w > 0 ? p.w : cat(id).w)).sort((a, b) => a - b);
  return gaps.length < 4 ? 0 : Math.max(0.85, Math.min(1.6, gaps[Math.floor(gaps.length / 2)]));
}
let gap = 0; // refreshed on every redraw
const price = (id, store) => state.prices[id]?.[store] ?? (store === 'i' && gap ? Math.round((state.prices[id]?.w ?? cat(id).w) * gap * 100) / 100 : cat(id)[store]);
// What a dinner still needs. With a freezer pack made, only the things that stay out of the bag count.
const packOf = r => (r && r.pack && state.packs[r.id] ? r.pack : null);
const needs = r => (packOf(r) ? r.ings.filter(([id]) => packOf(r).includes(id)) : r.ings);
// One pack covers one night: the first night that dinner is planned.
const packOn = (r, key) => (packOf(r) && days(14).find(d => state.plan[d.key] === r.id)?.key === key ? r.pack : null);
const missingOn = (r, key) => (packOn(r, key) ? needs(r) : r.ings).filter(([id]) => !state.have[id]);
const missing = r => needs(r).filter(([id]) => !state.have[id]);
const haveCount = r => r.ings.length - missing(r).length;
const meatOf = r => { const g = r.ings.find(([id]) => CATALOG[id] && CATALOG[id][1] === 'Meat'); return g ? CATALOG[g[0]][0].split(',')[0].toLowerCase() : ''; };
const thawDays = r => (r.kind ? 0 : r.thaw ?? (meatOf(r) ? 1 : 0)); // nights in the fridge a frozen roast or freezer pack needs
let span = 7; // how many days the shopping list covers
try { span = localStorage.getItem('simmer.span') === '14' ? 14 : 7; } catch { /* no storage */ }
const cookingNow = () => state.cooking && recipe(state.cooking.id) && !recipe(state.cooking.id).kind ? state.cooking : null;

// How much of a package a recipe uses, so two dinners that each need part of one share it on the list.
const UNITS = { lb: 'lb', cup: 'cup', cups: 'cup', oz: 'oz', clove: 'clove', cloves: 'clove', can: 'can', cans: 'can', jar: 'jar', jars: 'jar', bag: 'bag', bags: 'bag', slice: 'slice', slices: 'slice', handful: 'handful', handfuls: 'handful', tbsp: 'tbsp' };
function share(id, amount, packs) {
  if (packs) return packs; // the recipe says how many to buy
  const size = SIZE[id], m = /^(?:juice of )?(\d+ \d\/\d|\d+\/\d|\d+(?:\.\d+)?)(?: to (\d+(?:\.\d+)?))?\s*([a-z]+)?/i.exec(String(amount).trim());
  if (!size || !m) return 1;
  const qty = m[2] ? +m[2] : m[1].split(' ').reduce((sum, part) => sum + (part.includes('/') ? part.split('/')[0] / part.split('/')[1] : +part), 0);
  const per = size[UNITS[(m[3] || '').toLowerCase()] || 'each'];
  return per && qty > 0 ? qty / per : 1;
}
// What the planned dinners still need (this week, or two weeks), with packages added up across recipes.
function shopping() {
  gap = inglesGap();
  const need = new Map();
  const add = (id, packs) => { const cur = need.get(id) || { id, packs: 0 }; cur.packs += packs; need.set(id, cur); };
  const planned = new Set();
  for (const d of days(span)) {
    const r = recipe(state.plan[d.key]);
    if (!r) continue;
    if (d.i === 0 && cookingNow()?.id === r.id) { const sd = sideOf(state.sides[d.key]); if (sd && !sideCooking()) for (const [id, amt, packs] of sd.ings) if (!state.have[id]) add(id, share(id, amt, packs)); continue; }
    planned.add(r.id);
    for (const [id, amt, packs] of missingOn(r, d.key)) add(id, share(id, amt, packs) * size(r));
    const sd = sideOf(state.sides[d.key]);
    if (sd && !(d.i === 0 && sideCooking())) for (const [id, amt, packs] of sd.ings) if (!state.have[id]) add(id, share(id, amt, packs));
  }
  for (const id of state.prep) {
    const r = recipe(id);
    if (!r) continue;
    if (!r.kind) { // a dinner being made ahead as a freezer pack: what goes in the bag
      if (!r.pack || planned.has(r.id)) continue;
      for (const [iid, amt, packs] of r.ings) if (!state.have[iid] && !r.pack.includes(iid)) add(iid, share(iid, amt, packs));
      continue;
    }
    for (const [iid, amt, packs] of r.ings) if (!state.have[iid]) add(iid, share(iid, amt, packs));
  }
  for (const it of need.values()) it.packs = Math.max(1, Math.ceil(it.packs - 1e-6)); // parts of packages round up to whole ones
  for (const id of Object.keys(state.low)) if (CATALOG[id] && !need.has(id)) need.set(id, { id, packs: 1 }); // staples marked as running low
  const items = [...need.values()].sort((a, b) => SECTIONS.indexOf(cat(a.id).section) - SECTIONS.indexOf(cat(b.id).section));
  const total = store => items.reduce((sum, it) => sum + price(it.id, store) * it.packs, 0);
  return { items, w: total('w'), i: total('i') };
}

// When each meal was last made.
const lastMade = id => { for (let n = state.log.length - 1; n >= 0; n--) if (state.log[n].id === id) return state.log[n].day; return ''; };
const daysSince = id => { const d = lastMade(id); return d ? Math.round((new Date(today()) - new Date(d)) / 864e5) : 999; };
const madeText = id => { const d = lastMade(id); return d ? 'Made ' + new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''; };

// The morning message for each of the next seven days, kept with the kitchen so the server can send it.
function briefs() {
  const out = {};
  for (const d of week()) {
    const v = state.plan[d.key], r = recipe(v);
    let t = '';
    if (v === '@leftovers') t = `Leftovers tonight${leftName(d.key) ? ' (' + soft(leftName(d.key)) + ')' : ''}. Nothing to cook.`;
    else if (v === '@out') t = 'Eating out tonight. Nothing to cook.';
    else if (r) {
      const [h, m] = (state.dinner || '17:30').split(':').map(Number);
      const dinner = new Date(d.date); dinner.setHours(h, m, 0, 0);
      const need = missing(r).length;
      const sd = sideOf(state.sides[d.key]);
      t = `${r.name} tonight. ${r.oven ? 'Start it at' : `In the pot${onHigh(r) ? ' on high' : ''} by`} ${clock(new Date(dinner - leadMs(r)))} to eat at ${clock(dinner)}.${sd ? ` ${sd.name} in the Wonder Oven, started at ${clock(new Date(dinner - leadMs(sd)))}.` : ''}${need ? ` Still need ${need} ${need === 1 ? 'thing' : 'things'}.` : ''}`;
    }
    if ([0, 6].includes(d.date.getDay()) && state.prep.length) t += `${t ? ' ' : ''}Weekend prep: ${state.prep.map(id => recipe(id)?.name).filter(Boolean).join(', ')}.`;
    const old = Object.entries(state.fridge).filter(([id, f]) => recipe(id) && addDays(f.day, 3) === d.key).map(([id]) => soft(recipe(id).name));
    if (old.length) t += `${t ? ' ' : ''}Last day for the leftover ${listOf(old)}.`;
    if (t) out[d.key] = t;
  }
  return out;
}

// The alerts the server should send, each with the moment it is due. Worked out here because the phone knows the
// plan, the dinner time and what is in the pot; the server only watches the clock.
const ALERTS = [['morning', 'Morning plan', 'What is for dinner and when the pot goes on.'], ['start', 'Time to start', '20 minutes before the pot has to go on, and 5 minutes before the oven does.'],
  ['turn', 'Turn or stir', 'Partway through the oven time, when something has to be turned, stirred or added.'],
  ['ready', 'Dinner is ready', 'When the cooking time is up.'], ['thaw', 'Thaw tonight', '8 PM the night before a dinner with meat. Two nights before for big roasts.']];
const alertOn = k => state.alerts[k] !== false;
function thawText(r, d, n, nights) {
  const when = nights > 1 ? `on ${wd(d, 'long')}` : 'tomorrow';
  const tail = n > 1 ? (nights > 1 ? ' It needs two nights to thaw.' : ' It usually needs two nights, so check it has thawed before it goes in.') : '';
  return `${r.name} is ${when}. ${packOn(r, d.key) ? 'Move the freezer pack to the fridge tonight.' : `If the ${meatOf(r)} is frozen, move it to the fridge tonight.`}${tail}`;
}
// Dinners coming up whose meat should move to the fridge tonight.
function thawTonight() {
  return days(3).slice(1).map(d => ({ d, r: recipe(state.plan[d.key]) })).filter(x => x.r && !x.r.kind && thawDays(x.r) >= x.d.i);
}
const thawLine = x => `Move the ${packOn(x.r, x.d.key) ? 'freezer pack' : meatOf(x.r)} for ${x.d.i === 1 ? 'tomorrow' : wd(x.d, 'long')}'s ${soft(x.r.name)} to the fridge${packOn(x.r, x.d.key) ? '' : ' if it is frozen'}.`;
function nudges() {
  const out = [], now = Date.now(), bs = briefs();
  const at = (date, hhmm, shift = 0) => { const [h, m] = String(hhmm).split(':').map(Number); const t = new Date(date); t.setDate(t.getDate() + shift); t.setHours(h || 0, m || 0, 0, 0); return t.getTime(); };
  const pot = cookingNow();
  for (const d of days(9)) {
    const r = recipe(state.plan[d.key]);
    if (d.i < 7 && alertOn('morning') && bs[d.key]) out.push({ k: 'morning', at: at(d.date, state.brief || '07:00'), t: bs[d.key] });
    if (!r || r.kind) continue;
    if (d.i === 0 && pot && pot.id === r.id) { const x = sideOf(state.sides[d.key]); if (x && alertOn('start') && !sideCooking()) out.push({ k: 'side', at: at(d.date, state.dinner || '17:30') - leadMs(x) - 5 * MIN, t: `Time for the ${soft(x.name)}. Heat the Wonder Oven on ${ovenSet(x)}, and it is done with dinner.` }); continue; }
    const dinner = at(d.date, state.dinner || '17:30'), startBy = dinner - leadMs(r);
    const sd = sideOf(state.sides[d.key]);
    if (sd && d.i < 7 && alertOn('start') && !(d.i === 0 && sideCooking())) out.push({ k: 'side', at: dinner - leadMs(sd) - 5 * MIN, t: `Time for the ${soft(sd.name)}. Heat the Wonder Oven on ${ovenSet(sd)}, and it is done with dinner.` });
    if (d.i < 7 && alertOn('start') && !(d.i === 0 && pot)) out.push({ k: 'start', at: startBy - (r.oven ? 5 : 20) * MIN, t: r.oven ? `Start the ${soft(r.name)} at ${clock(new Date(startBy))} to eat at ${clock(new Date(dinner))}. Heat the Wonder Oven on ${ovenSet(r)}.` : `${r.name} needs to be in the pot${onHigh(r) ? ' on high' : ''} by ${clock(new Date(startBy))} to eat at ${clock(new Date(dinner))}.` });
    const n = thawDays(r);
    if (n && alertOn('thaw')) {
      // The night is chosen once, when the dinner is first planned: as many nights ahead as it needs, or the soonest night left.
      const memo = `${d.key}:${r.id}`;
      if (!state.thaws[memo]) { let k = n; while (k > 1 && at(d.date, '20:00', -k) < now) k--; state.thaws[memo] = at(d.date, '20:00', -k); }
      out.push({ k: 'thaw', at: state.thaws[memo], t: thawText(r, d, n, Math.round((at(d.date, '20:00') - state.thaws[memo]) / 864e5)) });
    }
  }
  if (pot && alertOn('ready') && !recipe(pot.id).oven) out.push({ k: 'ready', at: cookEnd(pot), t: `${recipe(pot.id).name} has had its ${hrs(pot.high ? highHours(recipe(pot.id)) : recipe(pot.id).hours)}. Dinner is ready when you are.` });
  // Oven steps are set a minute early: the server looks once a minute, most of the way through it, so they land close to on time.
  for (const o of ovensOn()) for (const ev of eventsOf(o)) if (alertOn(ev.end ? 'ready' : 'turn')) out.push({ k: ev.end ? 'ready' : 'turn', at: ev.at - MIN, t: `${ev.end ? '' : `${o.r.name}: `}${ev.t}` });
  // Anything due more than 45 minutes ago has been sent already or missed its moment.
  return out.filter(n => n.at > now - 45 * 60000).sort((a, b) => a.at - b.at).slice(0, 40);
}

// Fills the open nights: rotation first, nothing made in the last two weeks, the pot and the oven sharing the week,
// a side for a slow cooker dinner with no vegetable in it, and leftovers the night after a dinner that makes enough for two.
function autoplan(from = 0, to = 7) {
  const days_ = days(14), undo = snap();
  const used = new Set(Object.values(state.plan)), meats = {}, turns = { pot: 0, oven: 0 };
  const hoursLeft = (dinnerAt() - Date.now()) / HOUR;
  let filled = 0, leftovers = 0, sided = 0, lastMeat = '';
  for (const d of days_.slice(from, to)) { const r = recipe(state.plan[d.key]); if (state.plan[d.key] === '@leftovers') leftovers++; if (r) { meats[r.ings[0][0]] = (meats[r.ings[0][0]] || 0) + 1; turns[vessel(r)]++; } }
  for (const d of days_.slice(from, to)) {
    const before = recipe(state.plan[days_[d.i - 1]?.key]); if (before) lastMeat = before.ings[0][0];
    if (state.plan[d.key] || (d.i === 0 && cookingNow())) continue;
    const weekday = d.date.getDay() >= 1 && d.date.getDay() <= 5;
    let pool = allDinners().filter(r => !used.has(r.id) && (d.i > 0 || leadMs(r) / HOUR <= hoursLeft + 0.25));
    if (pool.some(r => daysSince(r.id) > 14)) pool = pool.filter(r => daysSince(r.id) > 14);
    if (!pool.length) continue;
    const score = r => [r.ings[0][0] === lastMeat ? 1 : 0, state.kid[r.id] === 'no' ? 1 : 0, state.rot[r.id] ? 0 : 1, turns[vessel(r)], meats[r.ings[0][0]] || 0, weekday && !r.oven && r.hours < 8 ? 1 : 0, packOf(r) ? 0 : 1, missing(r).length, -(state.rate[r.id] || 0), -r.protein];
    pool.sort((a, b) => { const x = score(a), y = score(b); for (let n = 0; n < x.length; n++) if (x[n] !== y[n]) return x[n] - y[n]; return 0; });
    const r = pool[0];
    state.plan[d.key] = r.id; used.add(r.id); filled++; justPlanned(d.key);
    meats[r.ings[0][0]] = (meats[r.ings[0][0]] || 0) + 1; turns[vessel(r)]++; lastMeat = r.ings[0][0];
    if (wantsSide(r) && !state.sides[d.key]) { const x = bestSides(r)[0]; if (x) { state.sides[d.key] = x.id; sided++; } }
    const next = d.i + 1 < to ? days_[d.i + 1] : null;
    if (next && leftovers < 2 && !state.plan[next.key] && over(r) >= eats()) { state.plan[next.key] = '@leftovers'; state.left[next.key] = r.id; filled++; leftovers++; justPlanned(next.key); }
  }
  if (!filled) return toast('Every night already has a plan');
  note(`planned ${filled} ${filled === 1 ? 'night' : 'nights'}${from ? ' of next week' : ''} with Plan it for me`);
  save(); render();
  const sh = shopping();
  toast(`Planned ${filled} ${filled === 1 ? 'night' : 'nights'}${sided ? `, ${sided} with an oven side` : ''}. The list is about ${money(Math.min(sh.w, sh.i))}.`, undo);
}

// The best thing to cook tonight when nothing is planned: fewest things to buy, then done by dinner, then protein.
function suggestion() {
  const hoursLeft = (dinnerAt() - Date.now()) / 36e5;
  const late = r => (leadMs(r) / HOUR > hoursLeft + 0.25 ? 1 : 0);
  const fresh = r => (daysSince(r.id) <= 7 ? 1 : 0); // not what was just eaten
  return allDinners().sort((a, b) => late(a) - late(b) || fresh(a) - fresh(b) || missing(a).length - missing(b).length || b.protein - a.protein)[0];
}

function timing(r) {
  const dinner = dinnerAt(), start = new Date(dinner - leadMs(r)), late = Date.now() > start.getTime();
  if (r.oven) return late ? `Start now and it is ready about ${clock(new Date(Date.now() + leadMs(r)))}.` : `Start it at ${clock(start)} to eat at ${clock(dinner)}.`;
  const high = highHours(r) && !onHigh(r) ? new Date(dinner - highHours(r) * HOUR) : null;
  if (!late) return `In the pot on ${onHigh(r) ? 'high' : 'low'} by ${clock(start)} to eat at ${clock(dinner)}.`;
  return high && Date.now() <= high.getTime() ? `Too late for low. On high, it has until ${clock(high)}.` : `Put it on now and it is ready about ${clock(new Date(Date.now() + cookMs(r)))}.`;
}

// ---------------------------------------------------------------- views

const stocked = () => Object.keys(CATALOG).filter(id => !id.startsWith('x_') || state.items[id]);
const prepList = () => state.prep.map(recipe).filter(r => r && (r.kind || r.pack));
const onRotation = (oven = null) => allDinners().filter(r => state.rot[r.id] && (oven === null || !!r.oven === oven));
// Leftovers only name a meal when someone has said which one they are from.
const leftName = key => { const r = recipe(state.left[key]); return r ? r.name : ''; };
const specialNote = (v, key) => v === '@out' ? 'Nothing to cook' : (leftName(key) ? `From the ${soft(leftName(key))}` : 'Tap to say what they are from');

// ---------------------------------------------------------------- the numbers behind the dashboard

// What one serving costs at Walmart prices, from the share of each package the recipe uses (staples left out).
function costOf(r) {
  let t = 0;
  for (const [id, amt, packs] of r.ings) { const c = CATALOG[id]; if (!c || c[5] || /to serve/.test(amt)) continue; t += price(id, 'w') * Math.min(share(id, amt, packs), packs || 9); }
  return t / (r.serves || (r.kind ? 8 : 4));
}
const timesMade = id => state.log.filter(l => l.id === id).length;
// How well a dinner fits right now, and why: each part is 0 to 1.
function fit(r, hoursLeft = 99) {
  const kid = state.kid[r.id] === 'yes' ? 1 : state.kid[r.id] === 'no' ? 0 : 0.5;
  const parts = {
    stock: haveCount(r) / r.ings.length,
    rating: state.rate[r.id] ? state.rate[r.id] / 5 : state.rot[r.id] ? 0.8 : 0.5,
    kid,
    fresh: Math.min(daysSince(r.id), 28) / 28,
    time: leadMs(r) / HOUR <= hoursLeft + 0.25 ? 1 : 0,
  };
  const score = Math.round(100 * (parts.stock * 0.3 + parts.rating * 0.25 + parts.kid * 0.15 + parts.fresh * 0.15 + parts.time * 0.15) + (state.rot[r.id] ? 4 : 0));
  return { parts, score: Math.min(99, score) };
}
// Each reason as a row: what it is, a bar, and what it means in plain words.
function reasons(r, f, hoursLeft = 99) {
  const d = daysSince(r.id), n = state.rate[r.id];
  const said = {
    stock: haveCount(r) === r.ings.length ? 'Have it all' : `Have ${haveCount(r)} of ${r.ings.length}`,
    rating: n ? '★'.repeat(n) : state.rot[r.id] ? 'On rotation' : 'Not rated',
    kid: state.kid[r.id] === 'yes' ? 'Eats it' : state.kid[r.id] === 'no' ? 'Not really' : 'Not marked',
    fresh: d >= 999 ? 'Never made' : d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`,
    time: f.parts.time ? (hoursLeft < 99 ? 'Ready in time' : 'Any night') : 'Too late tonight',
  };
  return `<ul class="why">${FIT_LABELS.map(([k, l]) => `<li><span>${l}</span><svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="6" rx="3" class="pk-track"/><rect width="${Math.max(3, f.parts[k] * 100).toFixed(0)}" height="6" rx="3" class="pk-bar ${f.parts[k] >= 0.7 ? 'hi' : f.parts[k] >= 0.4 ? 'mid' : 'lo'}"/></svg><b>${said[k]}</b></li>`).join('')}</ul>`;
}
const FIT_LABELS = [['stock', 'Ingredients'], ['rating', 'Your stars'], ['kid', KID], ['fresh', 'Last had'], ['time', 'Timing']];
const hms = ms => { const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`; };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// ---------------------------------------------------------------- the dinner line

// The pot and the oven on one clock, both ending at dinner. A slow cooker day is hours long and the oven only minutes, so
// when both are cooking the last stretch is drawn wider, with a break in the line where the scale changes.
function dinnerLine(lanes) {
  if (!lanes.length) return '';
  const end = Math.max(dinnerAt().getTime(), ...lanes.map(l => l.to)), t0 = Math.min(...lanes.map(l => l.pre ?? l.from));
  const oven = lanes.filter(l => l.kind === 'oven');
  const tb = oven.length && end - t0 > 3 * HOUR ? Math.min(...oven.map(l => l.pre ?? l.from)) - 8 * MIN : 0;
  const L = 2, W = 336, xb = tb ? L + W * 0.36 : 0;
  const x = t => { const c = Math.max(t0, Math.min(end, t)); return tb ? (c <= tb ? L + (c - t0) / (tb - t0) * (xb - L) : xb + (c - tb) / (end - tb) * (L + W - xb)) : L + (c - t0) / Math.max(1, end - t0) * W; };
  const n1 = v => v.toFixed(1), row = 52, H = lanes.length * row + 26;
  const body = lanes.map((l, k) => {
    const y = k * row + 24, a = x(l.from), b = x(l.to), p = x(l.pre ?? l.from), right = p > 170;
    return `<g class="lane ${l.kind}${l.live ? ' live' : ''}">
      <text class="dl-name" x="${right ? L + W : n1(p)}" y="${y - 8}" ${right ? 'text-anchor="end"' : ''}>${esc(l.name)}</text>
      ${p < a - 1 ? `<path class="dl-pre" d="M${n1(p)} ${y + 8}H${n1(a)}"/>` : ''}
      <rect class="dl-bar" x="${n1(a)}" y="${y}" width="${n1(Math.max(8, b - a))}" height="16" rx="8"/>
      ${l.live ? `<rect class="dl-done" data-a="${n1(a)}" x="${n1(a)}" y="${y}" width="${n1(Math.max(8, x(Date.now()) - a))}" height="16" rx="8"/><path class="dl-heat" d="M${n1(a + 8)} ${y + 8}H${n1(Math.max(a + 8, b - 8))}"/>` : ''}
      ${l.cues.map(c => `<circle class="dl-cue${c.at < Date.now() ? ' past' : ''}" cx="${n1(x(c.at))}" cy="${y + 8}" r="4.5"/>`).join('')}
    </g>`; }).join('');
  const marks = [[t0, 'start'], ...(tb ? [[Math.min(...oven.map(l => l.pre ?? l.from)), 'middle']] : []), [end, 'end']];
  return `<svg class="dline" viewBox="0 0 340 ${H}" data-t0="${t0}" data-tb="${tb}" data-xb="${n1(xb)}" data-end="${end}" role="img" aria-label="${esc(lanes.map(l => `${l.name}, ${clock(new Date(l.pre ?? l.from))} to ${clock(new Date(l.to))}`).join('. '))}">
    ${body}
    ${tb ? `<path class="dl-break" d="M${n1(xb - 4)} ${H - 22}l3-7 3 14 3-7"/>` : ''}
    ${marks.map(([t, at]) => `<text class="dl-time" x="${n1(at === 'start' ? L : at === 'end' ? L + W : x(t))}" y="${H - 5}" text-anchor="${at}">${clock(new Date(t))}</text>`).join('')}
    <g class="dl-now" transform="translate(${n1(x(Date.now()))} 0)"><path d="M0 21V${H - 21}"/><circle cy="${H - 21}" r="3.5"/></g>
  </svg>`;
}
// Moves the now line and the cooked part of each bar with the clock, without redrawing the screen.
function tickLine() {
  document.querySelectorAll('.dline').forEach(v => {
    const t0 = +v.dataset.t0, tb = +v.dataset.tb, xb = +v.dataset.xb, end = +v.dataset.end, now = Math.max(t0, Math.min(end, Date.now()));
    const at = tb ? (now <= tb ? 2 + (now - t0) / (tb - t0) * (xb - 2) : xb + (now - tb) / (end - tb) * (338 - xb)) : 2 + (now - t0) / Math.max(1, end - t0) * 336;
    v.querySelector('.dl-now')?.setAttribute('transform', `translate(${at.toFixed(2)} 0)`);
    v.querySelectorAll('.dl-done').forEach(b => b.setAttribute('width', Math.max(8, Math.min(+b.previousElementSibling.getAttribute('width'), at - +b.dataset.a)).toFixed(1)));
  });
}
// Tonight's lanes: the dinner itself, and its side if it has one.
function lanesTonight(r, cook, sd) {
  const T = dinnerAt().getTime(), out = [], sc = sideCooking();
  const lane = (x, c, to) => { const from = c ? c.start : to - cookMs(x); return { kind: vessel(x), name: x.oven ? `${x.side ? x.name : 'Wonder Oven'}, ${x.mins} min` : `Slow cooker on ${(c ? c.high : onHigh(x)) ? 'high' : 'low'}, ${hrs((c ? c.high : onHigh(x)) ? highHours(x) : x.hours)}`, from, to: c ? cookEnd(c) : to, live: !!c, cues: cuesOf(x).map(([m]) => ({ at: from + m * MIN })), ...(c || !x.oven ? {} : { pre: to - leadMs(x) }) }; };
  if (r) out.push(lane(r, cook, Math.max(T, cook ? 0 : Date.now() + leadMs(r))));
  if (sd) out.push(lane(sd, sc, Math.max(T, sc ? 0 : Date.now() + leadMs(sd))));
  return out;
}

// ---------------------------------------------------------------- the oven's steps, on time

// Steps already done (tapped, kept on this phone) and steps this phone has already rung for.
let did = new Set(); try { did = new Set(JSON.parse(localStorage.getItem('simmer.did')) || []); } catch { /* none */ }
const rung = new Set();
const markDid = key => { did.add(key); did = new Set([...did].slice(-40)); try { localStorage.setItem('simmer.did', JSON.stringify([...did])); } catch { /* this visit only */ } };
const stepsLeft = () => ovensOn().flatMap(eventsOf).filter(e => !did.has(e.key)).sort((a, b) => a.at - b.at);
// Three soft bell notes. Phones only allow sound after a tap, so the sound is got ready on the first one.
let bell = null;
document.addEventListener('pointerdown', () => { try { bell = bell || new (window.AudioContext || window.webkitAudioContext)(); if (bell.state === 'suspended') bell.resume(); } catch { bell = null; } }, { passive: true });
function ring() {
  try { navigator.vibrate?.([200, 100, 200]); } catch { /* not on iPhone */ }
  if (!bell || bell.state !== 'running') return;
  [[0, 880], [0.28, 1108.7], [0.56, 1318.5], [1.5, 880], [1.78, 1108.7], [2.06, 1318.5]].forEach(([w, hz]) => {
    const o = bell.createOscillator(), g = bell.createGain(), t = bell.currentTime + w; o.type = 'sine'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g).connect(bell.destination); o.start(t); o.stop(t + 1);
  });
}
for (const e of ovensOn().flatMap(eventsOf)) if (e.at < Date.now()) rung.add(e.key); // opened late: show it, do not ring for it
setInterval(() => {
  if (document.hidden) return;
  document.querySelectorAll('[data-until]').forEach(el => { el.textContent = hms(Number(el.dataset.until) - Date.now()); });
  tickLine();
  const due = ovensOn().flatMap(eventsOf).filter(e => e.at <= Date.now() && !rung.has(e.key));
  if (!due.length) return;
  due.forEach(e => rung.add(e.key)); ring();
  if (tab === 'home' && $('#sheet').hidden) render(); else toast(due[0].t);
}, 1000);

// ---------------------------------------------------------------- steam

// Steam over tonight's dish, only while something is really cooking. Soft puffs that rise, spread and fade.
let steamOn = 0;
function steam() {
  const cv = document.querySelector('canvas.steam'); const mine = ++steamOn;
  if (!cv || calm()) return;
  const g = cv.getContext('2d'), W = cv.width = 240, H = cv.height = 200, puffs = [];
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; const dg = dot.getContext('2d'), rg = dg.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,250,240,.55)'); rg.addColorStop(.5, 'rgba(255,250,240,.18)'); rg.addColorStop(1, 'rgba(255,250,240,0)'); dg.fillStyle = rg; dg.fillRect(0, 0, 64, 64);
  let last = 0;
  const draw = t => {
    if (mine !== steamOn || !cv.isConnected) return;
    requestAnimationFrame(draw);
    if (t - last < 33 || document.hidden) return; last = t;
    if (puffs.length < 26 && Math.random() < .3) puffs.push({ x: W * (.3 + Math.random() * .4), y: H * .92, s: 16 + Math.random() * 18, a: 0, w: Math.random() * 6.28, v: .7 + Math.random() * .6 });
    g.clearRect(0, 0, W, H);
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.y -= p.v; p.w += .035; p.x += Math.sin(p.w) * .5; p.s += .32; const life = p.y / (H * .92); p.a = Math.min(1, (1 - life) * 5) * Math.max(0, life - .06); if (p.y < 4) { puffs.splice(i, 1); continue; } g.globalAlpha = p.a * .5; g.drawImage(dot, p.x - p.s, p.y - p.s * 1.25, p.s * 2, p.s * 2.5); }
  };
  requestAnimationFrame(draw);
}
// The dish comes together: everything that goes in drops into the bowl or pan, then the full picture takes over.
async function playDish(box, r) {
  const src = box && !calm() && !state.photos?.[r.id] && clipOf(r.id, r.look, !!r.oven); if (!src) return;
  try {
    const url = URL.createObjectURL(await (await fetch(src)).blob()), film = new Image(); film.className = 'dish film'; film.alt = ''; film.src = url; await film.decode();
    if (!box.isConnected) return URL.revokeObjectURL(url);
    box.classList.add('filming'); box.append(film);
    setTimeout(() => { box.classList.remove('filming'); film.classList.add('out'); }, 1050);
    setTimeout(() => { film.remove(); URL.revokeObjectURL(url); }, 1600);
  } catch { /* the still picture is already there */ }
}

// ---------------------------------------------------------------- tonight

const btn = (label, attr, cls = 'btn') => `<button class="${cls}" ${attr}>${label}</button>`;
// The side for a slow cooker dinner: suggested, planned, or in the oven.
function sideRow(r, cook) {
  const sc = sideCooking(), sd = sideTonight();
  if (sd) {
    const start = dinnerAt() - leadMs(sd), late = Date.now() > start;
    return `<div class="siderow">${pic(sd)}<div><b>${esc(sd.name)}</b>
      <p>${sc ? `In the oven. Done at ${clock(new Date(cookEnd(sc)))}.` : late ? `Start it now. ${ovenSet(sd)}.` : `Start it at ${clock(new Date(start))} and it is done with dinner. ${ovenSet(sd)}.`}</p>
      <div class="acts">${sc ? btn('Take it out', 'data-sidedone', 'btn small') : btn('It is in the oven', `data-startside="${sd.id}"`, 'btn small oven')}${btn('Recipe', `data-side="${sd.id}"`, 'btn small line')}${sc ? '' : btn('Change', `data-pickside="${today()}"`, 'btn small line')}</div></div></div>`;
  }
  if (!r || !wantsSide(r)) return '';
  const x = bestSides(r)[0]; if (!x || Date.now() > dinnerAt().getTime() + HOUR) return '';
  return `<div class="siderow ask">${pic(x)}<div><b>Add a vegetable in the oven?</b><p>${esc(x.name)} takes ${x.mins} minutes and finishes with dinner.</p>
    <div class="acts">${btn('Add it', `data-addside="${x.id}" data-day="${today()}"`, 'btn small oven')}${btn('See others', `data-pickside="${today()}"`, 'btn small line')}</div></div></div>`;
}
function homeView() {
  const cook = cookingNow(), tonight = state.plan[today()], special = !cook && SPECIAL[tonight], planned = recipe(tonight);
  const r = cook ? recipe(cook.id) : planned || suggestion();
  const hoursLeft = (dinnerAt() - Date.now()) / HOUR;
  const ate = !cook && !planned && state.last && state.last.day === today() && recipe(state.last.id);
  const tooLate = !cook && !planned && !special && !ate && leadMs(r) / HOUR > hoursLeft + 1;
  const missed = !cook && planned && !planned.oven && leadMs(planned) / HOUR > hoursLeft + 1; // planned but never put on
  const next = week().slice(1).map(d => ({ d, r: recipe(state.plan[d.key]), v: state.plan[d.key] })).find(x => x.r || SPECIAL[x.v]);
  const nextLine = next ? (next.r ? `${dayName(next.d)} is ${esc(soft(next.r.name))}. ${next.r.oven ? 'Start it at' : 'In the pot by'} ${clock(new Date(dinnerAt() - leadMs(next.r)))}.` : `${dayName(next.d)}: ${SPECIAL[next.v].toLowerCase()}.`) : 'Nothing is planned for tomorrow yet.';
  const need = missing(r).length, steps = stepsLeft(), now = steps.find(e => e.at <= Date.now()), ahead = steps.find(e => e.at > Date.now());
  const stock = need ? `${plural(need, 'thing')} still to get.` : 'Everything is in the kitchen.';
  let head, big = '', say = '', acts = '', lanes = [], show = r, extra = '';
  const clockLine = (until, label) => `<p class="clock"><b data-until="${until}">${hms(until - Date.now())}</b><span>${label}</span></p>`;
  const stepBox = e => `<div class="nowdo"><p>${esc(e.t)}</p>${btn('Done', `data-did="${e.key}"`, 'btn')}</div>`;
  if (cook) {
    const done = cookEnd(cook);
    head = esc(r.name);
    if (r.oven) {
      extra = now && !now.end ? stepBox(now) : '';
      big = Date.now() >= done ? '' : ahead ? clockLine(ahead.at, ahead.end ? 'left in the oven' : 'to the next step') : '';
      say = Date.now() >= done ? `It has had its ${r.mins} minutes. Check the temperature before it comes out.` : ahead && !ahead.end ? `${esc(ahead.t)} Done at ${clock(new Date(done))}.` : `Done at ${clock(new Date(done))}. ${esc(ovenSet(r))}.`;
    } else {
      extra = now && !now.end ? stepBox(now) : '';
      big = Date.now() >= done ? '' : clockLine(done, `left in the pot, on ${cook.high ? 'high' : 'low'}`);
      say = Date.now() >= done ? `Ready since ${clock(new Date(done))}. It is holding on warm.` : `On since ${clock(new Date(cook.start))}, ready at ${clock(new Date(done))}.`;
    }
    acts = btn('Dinner is served', `data-served="${r.id}"`, 'btn wide') + btn('Recipe', `data-open="${r.id}"`, 'btn line');
    lanes = lanesTonight(r, cook, sideTonight());
  } else if (special) {
    const from = recipe(state.left[today()]); show = from;
    head = tonight === '@leftovers' ? (from ? `Leftover ${esc(soft(from.name))}` : 'Leftovers tonight') : 'Eating out tonight';
    say = tonight === '@leftovers' ? `Reheat it in the Wonder Oven: bake pan, foil over the top but clear of the heating elements, 325°F, until it is hot all the way through.` : `Nothing to cook. ${nextLine}`;
    acts = (tonight === '@leftovers' ? btn('We ate it', 'data-ateleft', 'btn wide') : '') + btn('Change', `data-pick="${today()}"`, 'btn line');
  } else if (missed) {
    const high = highHours(planned) && Date.now() + highHours(planned) * HOUR <= dinnerAt().getTime() + 1.25 * HOUR;
    const quick = dinners(true).filter(x => leadMs(x) / HOUR <= hoursLeft + .25).sort((a, b) => (state.rot[b.id] ? 1 : 0) - (state.rot[a.id] ? 1 : 0) || missing(a).length - missing(b).length)[0];
    head = `Too late for the ${esc(soft(r.name))} on low`;
    say = high ? `On high it takes about ${hrs(highHours(r))}, so it would be ready near ${clock(new Date(Date.now() + highHours(r) * HOUR))}.` : `Started now it would not be ready until ${clock(new Date(Date.now() + cookMs(r)))}.${quick ? ` The Wonder Oven could do the ${esc(soft(quick.name))} in ${Math.round(leadMs(quick) / MIN)} minutes instead.` : ''}`;
    acts = (high ? btn('It is on high now', `data-start="${r.id}" data-high="1"`, 'btn wide pot') : '') + (quick ? btn('Use the oven instead', `data-tonight="${quick.id}"`, high ? 'btn line' : 'btn wide oven') : '') + btn('Move it to tomorrow', `data-slide="${today()}"`, 'btn line') + btn('It is already on', `data-start-back="${r.id}"`, 'btn line') + btn('Change', `data-pick="${today()}"`, 'btn line');
  } else if (planned) {
    const at = dinnerAt() - leadMs(r);
    head = esc(r.name);
    big = Date.now() < at ? clockLine(at, r.oven ? 'until you start' : 'until it goes in') : '';
    say = `${timing(r)} ${stock}`;
    const highOnly = !r.oven && Date.now() > at && highHours(r) && !onHigh(r) && Date.now() <= dinnerAt() - highHours(r) * HOUR + 30 * MIN;
    acts = r.oven ? btn('The food is in the oven', `data-start="${r.id}"`, 'btn wide oven') : highOnly ? btn('It is on high', `data-start="${r.id}" data-high="1"`, 'btn wide pot') + btn('It is on low', `data-start="${r.id}"`, 'btn line') : btn(`It is in the pot, on ${onHigh(r) ? 'high' : 'low'}`, `data-start="${r.id}" ${onHigh(r) ? 'data-high="1"' : ''}`, 'btn wide pot');
    acts += btn('Recipe', `data-open="${r.id}"`, 'btn line') + btn('Change', `data-pick="${today()}"`, 'btn line');
    lanes = lanesTonight(r, null, sideTonight());
  } else if (ate) {
    show = ate; head = 'Dinner is done'; say = nextLine;
    acts = btn('Rate it', `data-open="${ate.id}"`, 'btn') + btn('Plan tomorrow', `data-pick="${week()[1].key}"`, 'btn line');
  } else if (tooLate) {
    show = null; head = 'Too late to cook tonight'; say = `Nothing in the pot or the oven can be ready near ${clock(dinnerAt())}. ${nextLine}`;
    acts = btn('Have leftovers', `data-plan="${today()}" data-id="@leftovers"`, 'btn') + btn('Eating out', `data-plan="${today()}" data-id="@out"`, 'btn line') + btn('Pick a meal anyway', `data-pick="${today()}"`, 'btn line');
  } else {
    head = `Nothing planned. How about ${esc(soft(r.name))}?`;
    say = `${timing(r)} ${need ? `You have ${haveCount(r)} of the ${r.ings.length} things it needs.` : 'Everything is in the kitchen.'}`;
    acts = btn('Make this tonight', `data-tonight="${r.id}"`, 'btn wide') + (onRotation().length ? btn('Surprise me', `data-spin="${today()}"`, 'btn line') : '') + btn('Pick something else', `data-pick="${today()}"`, 'btn line');
    lanes = lanesTonight(r, null, null);
  }
  const sd = !special && !ate && !tooLate && (cook || planned) && !r.oven ? sideTonight() : null;
  const all = days(14), nextPlanned = all.slice(7).filter(d => state.plan[d.key]).length, jobs = thawTonight();
  return `
  <section class="hero ${cook ? 'cooking ' : ''}${show ? vessel(show) : 'none'}">
    <div class="stage" ${show ? `data-clip="${show.id}"` : ''}>${show ? pic(show, true) : `<img class="dish" src="food/pot.webp?v=1" width="720" height="540" alt="">`}${sd ? `<div class="with">${pic(sd)}</div>` : ''}${cook || sideCooking() ? '<canvas class="steam" aria-hidden="true"></canvas>' : ''}</div>
    <h2>${head}</h2>
    ${extra}${big}
    <p class="when">${say}</p>
    ${dinnerLine(lanes)}
    <div class="acts">${acts}</div>
    ${cook || planned ? (missed ? '' : sideRow(r, cook)) : ''}
  </section>
  ${jobs.length ? `<p class="callout"><b>Before bed:</b> ${esc(jobs.map(thawLine).join(' ').replace(/^M/, 'm'))}</p>` : ''}
  ${setupCard()}

  <section class="block"><h2>This week</h2>
    <ul class="nights">${all.slice(0, 7).map(dayRow).join('')}</ul>
    ${all.slice(0, 7).some(d => !state.plan[d.key]) ? btn('Plan the open nights for me', 'data-autoplan="this"', 'btn wide') : ''}
    ${weekFood()}
    <button class="btn line wide" data-next-week aria-expanded="${showNext}">${showNext ? 'Hide next week' : `Next week${nextPlanned ? `, ${nextPlanned} planned` : ''}`}</button>
    ${showNext ? `<ul class="nights">${all.slice(7).map(dayRow).join('')}</ul>${all.slice(7).some(d => !state.plan[d.key]) ? btn('Plan next week for me', 'data-autoplan="next"', 'btn wide') : ''}` : ''}
  </section>

  ${fridgeBlock()}
  ${picks()}
  ${prepBlock()}

  <section class="block"><h2>Stock the kitchen</h2>
    <p class="note">Photograph the fridge, the pantry or a receipt, and Simmer ticks off what it sees.</p>
    <div class="acts even"><button class="btn line" data-snap="pantry">${ICON.camera} Pantry photo</button><button class="btn line" data-snap="receipt">${ICON.camera} Receipt photo</button></div>
  </section>
  ${cooked()}
  <div class="foot">
    <button class="link" data-dinner>Dinner at ${clock(dinnerAt())}</button>
    <button class="link" data-eaters>We eat ${eats()} servings a night</button>
    <button class="link" data-morning>Alerts are ${pushIsOn() ? 'on' : 'off'}</button>
    <button class="link" data-share-app>Add another phone</button>
    <button class="link" data-who-ask>${who ? `This is ${esc(who)}'s phone` : 'Name this phone'}</button>
  </div>`;
}
let showNext = false;
// Every ingredient this week's dinners use, one tick each: green is in the house, coral is still to buy.
function weekFood() {
  const seen_ = new Map();
  for (const d of week()) { const r = recipe(state.plan[d.key]); if (!r) continue; for (const [id] of [...r.ings, ...(sideOf(state.sides[d.key])?.ings || [])]) seen_.set(id, !!state.have[id]); }
  if (!seen_.size) return '';
  const list = [...seen_.values()].sort((a, b) => b - a), got = list.filter(Boolean).length, shop = shopping();
  return `<button class="weekfood" data-tab="list"><span><b>${got} of ${list.length}</b> ingredients for this week are in the house.</span>
    <svg viewBox="0 0 ${list.length * 10 - 3} 20" preserveAspectRatio="none" aria-hidden="true">${list.map((h, n) => `<rect class="${h ? 'have' : 'need'}" x="${n * 10}" width="7" height="20" rx="2"/>`).join('')}</svg>
    <span>${shop.items.length ? `${plural(shop.items.length, 'thing')} to buy, about ${money(Math.min(shop.w, shop.i))} at ${shop.w <= shop.i ? 'Walmart' : 'Ingles'}.` : 'Nothing to buy.'}</span></button>`;
}
// Leftovers in the fridge, with the last day to eat them (three days, the short end of the USDA's three to four).
function fridgeBlock() {
  const list = Object.entries(state.fridge).map(([id, f]) => ({ r: recipe(id), f, by: addDays(f.day, 3) })).filter(x => x.r).sort((a, b) => (a.by < b.by ? -1 : 1));
  if (!list.length) return '';
  const say = by => { const n = Math.round((new Date(by) - new Date(today())) / 864e5); return n < 0 ? 'Past its days. Throw it out.' : n === 0 ? 'Eat it today.' : n === 1 ? 'Eat it by tomorrow.' : `Eat it by ${new Date(by + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' })}.`; };
  return `<section class="block"><h2>In the fridge</h2><ul class="nights">${list.map(({ r, f, by }) => `<li class="night left${by <= today() ? ' soon' : ''}"><button class="nb" data-planleft="${r.id}"><span class="nt">${pic(r)}</span><span class="nm">Leftover ${esc(soft(r.name))}<small>${plural(f.n, 'serving')}. ${say(by)}</small></span></button><button class="swap text" data-goneleft="${r.id}" aria-label="The leftover ${esc(r.name)} is gone">Gone</button></li>`).join('')}</ul></section>`;
}
function prepBlock() {
  const stashed = Object.keys(state.stash).filter(recipe), packed = Object.keys(state.packs).filter(recipe), prep = prepList();
  return `<section class="block"><h2>Weekend prep</h2>
    ${prep.length ? `<ul class="nights">${prep.map(p => `<li class="night"><button class="nb" data-open="${p.id}"><span class="nt">${pic(p)}</span><span class="nm">${esc(p.name)}<small>${p.kind ? esc(p.method) : 'Freezer pack'}. ${prepMissing(p) ? `${prepMissing(p)} to buy.` : 'Ready to make.'}</small></span></button></li>`).join('')}</ul>` : `<p class="note">Batch breakfasts and snacks for ${KID}, or bag up dinners raw for the freezer. What they need goes on the list.</p>`}
    <div class="acts even"><button class="btn line" data-goto="breakfast">${KID}'s food</button><button class="btn line" data-goto-packs>${ICON.snow} Freezer packs</button></div>
    ${stashed.length || packed.length ? `<h3>Made and waiting</h3><ul class="nights">${packed.map(id => { const p = recipe(id); return `<li class="night"><button class="nb" data-open="${p.id}"><span class="nt">${pic(p)}</span><span class="nm">${esc(p.name)}<small>Freezer pack from ${shortDate(state.packs[id])}. Needs ${thawDays(p) > 1 ? 'two nights' : 'a night'} in the fridge first.</small></span></button><button class="swap text" data-unpack="${p.id}" aria-label="The ${esc(p.name)} freezer pack is used up">Used</button></li>`; }).join('')}
      ${stashed.map(id => { const p = recipe(id); return `<li class="night"><button class="nb" data-open="${p.id}"><span class="nt">${pic(p)}</span><span class="nm">${esc(p.name)}<small>Made ${shortDate(state.stash[id])}. ${esc(p.keeps)}</small></span></button><button class="swap text" data-gone="${p.id}" aria-label="${esc(p.name)} is all gone">Gone</button></li>`; }).join('')}</ul>` : ''}</section>`;
}
// The last eight weeks, one plate per dinner cooked, colored by what cooked it.
function cooked() {
  const wk = Array.from({ length: 8 }, () => []), now = new Date(today() + 'T12:00:00');
  for (const l of state.log) { const back = Math.floor((now - new Date(l.day + 'T12:00:00')) / (7 * 864e5)), r = recipe(l.id); if (back >= 0 && back < 8 && !r?.kind) wk[7 - back].push(vessel(r)); }
  const total = wk.flat().length, recent = [...state.acts].reverse().slice(0, 4);
  if (!total && !recent.length) return '';
  const top = Math.max(4, ...wk.map(w => w.length)), H = top * 17 + 22;
  return `<section class="block"><h2>Lately</h2>
    ${total ? `<p class="note">${plural(total, 'dinner')} cooked at home in eight weeks: ${wk.flat().filter(v => v === 'pot').length} in the pot, ${wk.flat().filter(v => v === 'oven').length} in the oven.</p>
    <svg class="plates" viewBox="0 0 336 ${H}" role="img" aria-label="Dinners cooked each week for eight weeks: ${wk.map(w => w.length).join(', ')}">${wk.map((w, i) => `${w.map((v, k) => `<circle class="${v} d${(i + k) % 8}" cx="${i * 42 + 21}" cy="${H - 30 - k * 17}" r="7"/>`).join('')}<text x="${i * 42 + 21}" y="${H - 5}" text-anchor="middle">${i === 7 ? 'Now' : 7 - i + 'w'}</text>`).join('')}</svg>` : ''}
    ${recent.length ? `<ul class="lately">${recent.map(actRow).join('')}</ul>${state.acts.length > 4 ? '<button class="link" data-acts>See everything</button>' : ''}` : ''}</section>`;
}
// The best dinner for the next open night, with the reasons in plain words.
function picks() {
  const open = week().find(d => !state.plan[d.key] && !(d.i === 0 && (cookingNow() || (dinnerAt() - Date.now()) / HOUR < 0.6)));
  if (!open || open.i === 0) return ''; // tonight's suggestion is already at the top
  const used = new Set(Object.values(state.plan));
  const ranked = allDinners().filter(r => !used.has(r.id)).map(r => ({ r, f: fit(r) })).sort((a, b) => b.f.score - a.f.score).slice(0, 3);
  if (!ranked.length) return '';
  const when = open.i === 1 ? 'tomorrow' : wd(open, 'long');
  return `<section class="block"><h2>Good for ${when}</h2><ul class="cards">${ranked.slice(0, 2).map(({ r }) => recipeRow(r, `data-open="${r.id}"`)).join('')}</ul>
    ${btn(`Plan the ${esc(soft(ranked[0].r.name))}`, `data-plan="${open.key}" data-id="${ranked[0].r.id}"`, 'btn line wide')}</section>`;
}
// One short prompt at a time for a phone that is new to Simmer: whose it is, then the home screen, then alerts.
const hinted = k => { try { return localStorage.getItem('simmer.hint.' + k) === '1'; } catch { return true; } };
function setupCard() {
  if (!who) return `<div class="whose"><p><b>Whose phone is this?</b> Then Simmer can say who changed what.</p>
    <div class="acts"><button class="btn small" data-who="Katie">Katie</button><button class="btn small" data-who="Chris">Chris</button><button class="btn small line" data-who-ask>Someone else</button></div></div>`;
  const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent), asApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (iPhone && !asApp && !hinted('home')) return `<div class="whose hint"><p><b>Put Simmer on your home screen.</b> Tap the Share button at the bottom of Safari, then Add to Home Screen. It opens like an app from there, and alerts only work that way.</p>
    <div class="acts"><button class="btn small line" data-hint="home">Got it</button></div></div>`;
  if ((asApp || !iPhone) && canPush() && !pushIsOn() && !hinted('alerts')) return `<div class="whose hint"><p><b>Want a nudge at the right moment?</b> Simmer can send the morning plan, when to start the pot or the oven, when to turn something, and what to thaw the night before.</p>
    <div class="acts"><button class="btn small" data-morning>Set up alerts</button><button class="btn small line" data-hint="alerts">Not now</button></div></div>`;
  return '';
}
// Moves a dinner to the next night. The dinners planned straight after it move back a day too, up to the first open night.
function slide(key) {
  const all = days(14), at = all.findIndex(d => d.key === key);
  if (at < 0 || !state.plan[key]) return closeSheet();
  let end = at;
  while (end < all.length && state.plan[all[end].key]) end++;
  if (end >= all.length) return toast('There is no open night in the next two weeks to move it into');
  const undo = snap(), name = SPECIAL[state.plan[key]] || recipe(state.plan[key])?.name || 'dinner';
  for (let n = end; n > at; n--) {
    const to = all[n].key, from = all[n - 1].key;
    state.plan[to] = state.plan[from];
    if (state.left[from]) state.left[to] = state.left[from]; else delete state.left[to];
    if (state.sides[from]) state.sides[to] = state.sides[from]; else delete state.sides[to];
  }
  delete state.plan[key]; delete state.left[key]; delete state.sides[key];
  note(`moved ${soft(name)} ${at === 0 ? 'to tomorrow' : 'a day later'}`);
  save(); closeSheet(); render();
  toast(end - at > 1 ? `Moved. ${end - at} dinners slid back a day.` : at === 0 ? 'Moved to tomorrow' : 'Moved a day later', undo);
}
const shortDate = key => new Date(key + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const prepMissing = p => (p.kind ? missing(p).length : p.ings.filter(([id]) => !p.pack.includes(id) && !state.have[id]).length);
const actRow = a => `<li><span><b>${a.w ? (a.w === who ? 'You' : esc(a.w)) : 'Someone'}</b> ${esc(actText(a))}</span><small>${ago(a.t)}</small></li>`;
function dayRow(d) {
  const v = state.plan[d.key], p = recipe(v), just = justSet.has(d.key) ? ' just' : '', day = `<span class="nd">${d.i === 0 ? 'Today' : wd(d, 'short')}${d.i > 6 ? `<small>${d.date.getDate()}</small>` : ''}</span>`;
  const swap = `<button class="swap" data-pick="${d.key}" aria-label="Change dinner for ${dayName(d)}">${ICON.swap}</button>`;
  if (SPECIAL[v]) { const from = recipe(state.left[d.key]);
    return `<li class="night left${just}"><button class="nb" ${v === '@leftovers' ? `data-leftrow="${d.key}"` : `data-pick="${d.key}"`} aria-label="${dayName(d)}: ${SPECIAL[v]}. ${esc(specialNote(v, d.key))}.">${day}
      <span class="nt">${from ? pic(from) : ''}</span><span class="nm">${from ? `Leftover ${esc(soft(from.name))}` : SPECIAL[v]}<small>${from ? 'Nothing to cook.' : `${esc(specialNote(v, d.key))}.`}</small></span></button>${swap}</li>`; }
  if (!p) return `<li class="night open${just}"><button class="nb" data-pick="${d.key}" aria-label="${dayName(d)}: add a meal">${day}<span class="nt"><i class="empty">${ICON.plus}</i></span><span class="nm">Add a dinner</span></button></li>`;
  const miss = missingOn(p, d.key).length, sd = sideOf(state.sides[d.key]), dinner = dinnerAt(); 
  return `<li class="night ${vessel(p)}${just}"><button class="nb" data-open="${p.id}" aria-label="${dayName(d)}: ${esc(p.name)}. Open the recipe.">${day}
    <span class="nt">${pic(p)}</span><span class="nm">${esc(p.name)}${sd ? `<em>with ${esc(soft(sd.name))}</em>` : ''}
    <small><i class="v">${ICON[vessel(p)]}</i>${p.oven ? 'Start at' : 'On by'} ${clock(new Date(dinner - leadMs(p)))}${packOn(p, d.key) ? ', from the freezer' : ''}${miss ? `, <b>${miss} to buy</b>` : ''}</small></span></button>${swap}</li>`;
}

const FILTERS = [['all', 'All'], ['rotation', 'On rotation'], ['ranked', 'Top rated'], ['mine', 'Yours'], ['kid', `${KID} eats it`], ['pack', 'Freezer packs'], ['quick', 'Least prep'], ['allday', 'All day, 8+ hrs'], ['ready', 'Have everything'], ['protein', 'Most protein'], ['few', 'Fewest things']];
const OFILTERS = [['all', 'All'], ['rotation', 'On rotation'], ['ranked', 'Top rated'], ['mine', 'Yours'], ['kid', `${KID} eats it`], ['fast', 'Fastest'], ['quick', 'Least prep'], ['ready', 'Have everything'], ['protein', 'Most protein'], ['few', 'Fewest things']];
// Narrows a list of dinners by one of the chips. Shared by the slow cooker and Wonder Oven shelves.
function narrow(list, f) {
  let empty = 'Nothing is fully stocked yet. Photograph the fridge and pantry, or tick things off in Kitchen.';
  if (f === 'rotation') { list = list.filter(r => state.rot[r.id]).sort(loved); empty = 'Nothing is on rotation yet. Open a meal you loved and tap Put on rotation, or add one of your own.'; }
  if (f === 'ranked') { list = list.filter(r => state.rate[r.id]).sort((a, b) => state.rate[b.id] - state.rate[a.id] || loved(a, b)); empty = 'No meals are rated yet. Open a meal and give it stars; the best ones rise to the top here.'; }
  if (f === 'mine') { list = list.filter(r => r.mine).sort(loved); empty = 'None of your own yet. Add one from a recipe card, a cookbook, a website or a Pinterest pin.'; }
  if (f === 'kid') { list = list.filter(r => state.kid[r.id] === 'yes').sort(loved); empty = `Nothing is marked yet. Open a meal and say whether ${KID} ate it.`; }
  if (f === 'pack') list = list.filter(r => r.pack);
  if (f === 'quick') list = list.filter(r => r.prep).sort((a, b) => a.prep - b.prep || a.ings.length - b.ings.length);
  if (f === 'fast') list = [...list].sort((a, b) => (a.mins || a.hours * 60) - (b.mins || b.hours * 60));
  if (f === 'allday') list = list.filter(r => r.hours >= 8);
  if (f === 'ready') list = list.filter(r => !missing(r).length);
  if (f === 'protein') list = [...list].sort((a, b) => b.protein - a.protein);
  if (f === 'few') list = [...list].sort((a, b) => a.ings.length - b.ings.length);
  return { list, empty };
}
// Her recipes are what the rotation is built from, so adding one sits at the top of every shelf.
const ownCard = oven => `<button class="btn line wide" data-own="${oven ? 'oven' : 'slow'}">${ICON.plus} Add your own recipe</button>`;
const starText = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '';

function recipeRow(r, attr, rank) {
  const m = missing(r).length;
  return `<li><button class="tile ${r.kind ? 'kid' : vessel(r)}" ${attr}>
    <span class="plate">${pic(r)}${state.rot[r.id] ? `<i class="onrot" title="On rotation">${ICON.turn}</i>` : ''}${rank ? `<i class="rank">${rank}</i>` : ''}</span>
    <span class="name">${esc(r.name)}</span>
    <span class="how">${r.kind ? esc(r.makes) : r.oven ? `<i class="v">${ICON.oven}</i>${r.mins} min` : `<i class="v">${ICON.pot}</i>${hrs(r.hours)}`}${r.mine ? ', yours' : ''}</span>
    ${state.rate[r.id] ? `<span class="stars" aria-label="${plural(state.rate[r.id], 'star')}">${starText(state.rate[r.id])}</span>` : ''}
    <span class="stock ${m ? '' : 'ok'}">${m ? `Have ${haveCount(r)} of ${r.ings.length}` : 'Have everything'}</span>
  </button></li>`;
}

let shelfKind = 'dinner';
const SHELVES = [['dinner', 'Dinners'], ['breakfast', `${KID}'s breakfasts`], ['snack', `${KID}'s snacks`]];
const loved = (a, b) => (state.rot[b.id] ? 1 : 0) - (state.rot[a.id] ? 1 : 0) || (state.rate[b.id] || 0) - (state.rate[a.id] || 0);

function recipesView() {
  const finder = `<label class="find"><span class="vh">Find a recipe</span><input id="find" type="search" autocomplete="off" enterkeyhint="search" placeholder="Find a recipe"></label>`;
  const shelves = `<div class="seg" role="group" aria-label="Kind of recipe">${SHELVES.map(([id, label]) =>
    `<button data-shelf="${id}" aria-pressed="${shelfKind === id}">${label}</button>`).join('')}</div>${finder}`;
  const waiting = RECIPES.filter(r => r.idea).length;
  const more = canWrite ? `${waiting ? `<button class="btn wide ideas" data-back-ideas>See the ${waiting} new ${waiting === 1 ? 'recipe' : 'recipes'} again</button>` : ''}<button class="btn line wide ideas" data-ideas="${shelfKind}">Give me new ideas</button>` : '';
  if (shelfKind !== 'dinner') {
    const list = RECIPES.filter(r => r.kind === shelfKind && !r.idea && !r.oven).sort(loved);
    return `${shelves}
    <p class="note">Make a batch on the weekend and keep it in the fridge or freezer. Nothing here has added sugar. More for ${KID} in the Oven tab.</p>
    <ul class="cards">${list.map(r => recipeRow(r, `data-open="${r.id}"`)).join('')}</ul>${ownCard(false)}${more}`;
  }
  const { list, empty } = narrow(dinners(false), filter);
  const rotN = onRotation(false).length;
  return `${shelves}
  <div class="chips" role="group" aria-label="Filter dinners">
    ${FILTERS.map(([id, label]) => `<button class="chip" data-filter="${id}" aria-pressed="${filter === id}">${label}${id === 'rotation' && rotN ? ` <small>${rotN}</small>` : ''}</button>`).join('')}
  </div>
  ${filter === 'rotation' && list.length ? `<button class="btn wide spin" data-spin="next" data-from="slow">Surprise me from the rotation</button>` : ''}
  ${filter === 'pack' ? `<p class="note">These can be bagged up raw and frozen, then tipped into the pot on a busy day. Open one for how.</p>` : ''}
  ${list.length ? `<ul class="cards">${list.map((r, n) => recipeRow(r, `data-open="${r.id}"`, filter === 'ranked' ? n + 1 : 0)).join('')}</ul>` : `<p class="note">${empty}</p>`}
  ${ownCard(false)}${more}`;
}

// ---------------------------------------------------------------- the Wonder Oven

let ovenKind = 'dinner', ovenFilter = 'all', showGuide = false;
// The three dials, turned to what a recipe needs: mode, temperature and time.
const MODES = ['Toast', 'Bake', 'Roast', 'Air fry', 'Broil', 'Reheat'];
function dials(r) {
  const turn = (n, lo, hi) => Math.round(-135 + 270 * Math.max(0, Math.min(1, (n - lo) / (hi - lo))));
  const ticks = Array.from({ length: 11 }, (_, n) => { const a = (-135 + 27 * n - 90) * Math.PI / 180; return `M${(40 + Math.cos(a) * 33).toFixed(1)} ${(40 + Math.sin(a) * 33).toFixed(1)}L${(40 + Math.cos(a) * 37).toFixed(1)} ${(40 + Math.sin(a) * 37).toFixed(1)}`; }).join('');
  const k = (label, value, deg, delay) => `<div class="dial"><svg viewBox="0 0 80 80" aria-hidden="true"><path class="dt" d="${ticks}"/><circle class="df" cx="40" cy="40" r="28"/>
    <g transform="rotate(${deg} 40 40)">${calm() ? '' : `<animateTransform attributeName="transform" type="rotate" from="-135 40 40" to="${deg} 40 40" dur="1.1s" begin="${delay}s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/>`}<path class="dh" d="M40 36V17"/></g></svg><b>${esc(value)}</b><small>${label}</small></div>`;
  return `<div class="dials" role="img" aria-label="Set the Wonder Oven to ${esc(ovenSet(r))}">${k('Mode', r.mode, -135 + 54 * Math.max(0, MODES.indexOf(r.mode)), .15)}${k('Temperature', r.temp + '°F', turn(r.temp, 200, 450), .35)}${k('Timer', r.mins + ' min', turn(r.mins, 0, 60), .55)}</div>
  ${r.steam ? '<p class="tip"><b>Steam:</b> once it is hot, pour 2 teaspoons of water into the opening on top. That is the most it takes at one time.</p>' : ''}
  ${r.mins < 10 ? '<p class="tip"><b>Short time:</b> turn the timer past 10 first, then back to the minutes you want.</p>' : ''}
  ${r.mins > 60 ? '<p class="tip"><b>Long time:</b> the timer stops at 60 minutes, so turn it again.</p>' : ''}
  ${cuesOf(r).length ? `<p class="tip"><b>Simmer will tell you when:</b> ${cuesOf(r).map(([m, t]) => `at ${m} minutes, ${esc(t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, ''))}`).join('; ')}.</p>` : ''}`;
}
function ovenView() {
  const seg = `<div class="seg" role="group" aria-label="Kind of recipe"><button data-oshelf="dinner" aria-pressed="${ovenKind === 'dinner'}">Dinners</button><button data-oshelf="side" aria-pressed="${ovenKind === 'side'}">Sides</button><button data-oshelf="kid" aria-pressed="${ovenKind === 'kid'}">${KID}'s food</button></div>`;
  const finder = `<label class="find"><span class="vh">Find a Wonder Oven recipe</span><input id="find" type="search" autocomplete="off" enterkeyhint="search" placeholder="Find an oven recipe"></label>`;
  const waiting = RECIPES.filter(r => r.idea).length;
  const more = canWrite && ovenKind !== 'side' ? `${waiting ? `<button class="btn wide ideas" data-back-ideas>See the ${waiting} new ${waiting === 1 ? 'recipe' : 'recipes'} again</button>` : ''}<button class="btn line wide ideas" data-ideas="${ovenKind === 'kid' ? 'snack' : 'dinner'}" data-oven>Give me new Wonder Oven ideas</button>` : '';
  const rot = onRotation(true);
  const hero = `<section class="ovenhero"><img src="food/oven.webp?v=1" width="640" height="480" alt=""><div>
    <p class="when">Dinner in about half an hour, or a vegetable to go with the pot.</p>
    ${rot.length ? btn('Surprise me from the oven rotation', 'data-spin="next" data-from="oven"', 'btn oven wide') : ''}</div></section>`;
  const guide = `<button class="btn line wide" data-guide aria-expanded="${showGuide}">${showGuide ? 'Hide the cheat sheet' : 'Wonder Oven cheat sheet'}</button>
  ${showGuide ? `<div class="guide">
    <p><b>No parchment.</b> The manual rules out parchment, baking paper and paper cups inside this oven. Oil the pan instead. Foil is fine on or under food as long as it never touches the heating elements or covers the crumb tray.</p>
    <p><b>Heating it up.</b> Set the mode and temperature, then turn the timer to about 2 1/2 minutes. When it chimes, it is hot.</p>
    <p><b>Under 10 minutes.</b> Turn the timer past 10, then back down to the time you want.</p>
    <p><b>Steam.</b> Once it is hot, pour water into the opening on top: 2 teaspoons at the most. Good for chicken breasts, pork and roasts. Skip it when you want crispy.</p>
    <p><b>Two racks.</b> For air frying, the basket goes on top and the bake pan under it to catch drips.</p>
    <p><b>Which mode.</b> Air fry for crispy, Roast for one-pan dinners, Bake for egg squares, meatballs and anything in sauce, Toast and Broil to melt cheese.</p>
    <p><b>Is it done?</b> The dials are close, not exact. Go by a thermometer: chicken and turkey 165°F, ground meat 160 to 165°F, pork and salmon 145°F.</p>
    <p><b>A regular oven recipe.</b> Same temperature, but start checking 5 to 10 minutes early.</p>
    <p><b>Leftovers.</b> Reheat in the bake pan at 325°F until hot all the way through. Do not reheat them in the slow cooker: it warms too slowly to be safe.</p>
    <p><b>Washing up.</b> Hand wash the basket, pan and rack. The dishwasher wears off the finish.</p>
  </div>` : ''}`;
  if (ovenKind === 'side') return `${hero}${seg}<p class="note">Each one goes with a slow cooker dinner. Add one to a night and Simmer times it to finish when the pot does.</p>
    <ul class="cards">${SIDES.map(r => `<li><button class="tile oven" data-side="${r.id}"><span class="plate">${pic(r)}</span><span class="name">${esc(r.name)}</span><span class="how"><i class="v">${ICON.oven}</i>${r.mins} min</span></button></li>`).join('')}</ul>${guide}`;
  if (ovenKind === 'kid') {
    const list = RECIPES.filter(r => r.oven && r.kind && !r.idea).sort(loved);
    return `${hero}${seg}
    <p class="note">Batch these on the weekend and keep them in the fridge or freezer.</p>
    <ul class="cards">${list.map(r => recipeRow(r, `data-open="${r.id}"`)).join('')}</ul>${ownCard(true)}${more}${guide}`;
  }
  const { list, empty } = narrow(dinners(true), ovenFilter);
  return `${hero}${seg}${finder}
  <div class="chips" role="group" aria-label="Filter Wonder Oven dinners">
    ${OFILTERS.map(([id, label]) => `<button class="chip" data-ofilter="${id}" aria-pressed="${ovenFilter === id}">${label}${id === 'rotation' && rot.length ? ` <small>${rot.length}</small>` : ''}</button>`).join('')}
  </div>
  ${list.length ? `<ul class="cards">${list.map((r, n) => recipeRow(r, `data-open="${r.id}"`, ovenFilter === 'ranked' ? n + 1 : 0)).join('')}</ul>` : `<p class="note">${empty}</p>`}
  ${ownCard(true)}${more}${guide}`;
}
const shortName = id => CATALOG[id][0].split(',')[0].replace(/^(Shredded|Dried|Ground(?! turkey)|Dry|Rolled|Mild|Yellow|Plain|Grated) (?=\w)/, '').replace(/^\w/, c => c.toUpperCase());
function kitchenView() {
  const item = id => { const st = CATALOG[id][5], on = !!state.have[id], low = !!state.low[id];
    return `<li><button class="jar${low ? ' low' : ''}" ${st ? `data-staple="${id}"` : `data-have="${id}"`} aria-pressed="${on}" aria-label="${esc(CATALOG[id][0])}${low ? ', running low' : ''}">${food(id, CATALOG[id][1])}<span>${esc(shortName(id))}</span>${low ? '<i>low</i>' : ''}</button></li>`; };
  return `
  <div class="acts even"><button class="btn line" data-snap="pantry">${ICON.camera} Pantry photo</button><button class="btn line" data-snap="receipt">${ICON.camera} Receipt photo</button></div>
  <p class="note">Tap what you have. It comes off the shopping list, and recipes know you can make them.</p>
  ${SECTIONS.map(sec => { const ids = stocked().filter(id => CATALOG[id][1] === sec), n = ids.filter(id => state.have[id]).length;
    return `<section class="block"><h2>${sec}<small>${n} of ${ids.length}</small></h2>
    ${sec === 'Staples' ? '<p class="note">Tap once for running low, which puts it on the list. Tap again for out, and again for have.</p>' : ''}
    <ul class="shelf">${ids.map(item).join('')}${'<li class="gap" aria-hidden="true"></li>'.repeat((4 - ids.length % 4) % 4)}</ul></section>`; }).join('')}
  <section class="block"><h2>Other things on hand</h2>
  ${state.extra.length ? `<div class="chips wrap">${state.extra.map((n, i) => `<button class="chip x" data-extra="${i}" aria-label="Remove ${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
  <form class="add" id="addExtra">
    <label for="extra">Add something else</label>
    <div><input id="extra" autocomplete="off" enterkeyhint="done" maxlength="40"><button class="btn small">Add</button></div>
  </form></section>`;
}

function listView() {
  const shop = shopping();
  const spanSeg = `<div class="seg" role="group" aria-label="How far ahead to shop"><button data-span="7" aria-pressed="${span === 7}">This week</button><button data-span="14" aria-pressed="${span === 14}">Two weeks</button></div>`;
  const mine = `<section class="block">${state.todo.length ? `<h2>Also on the list</h2><ul class="buy">${state.todo.map((t, n) => `<li><button class="tick" data-todo="${n}" aria-label="Bought ${esc(t)}">${ICON.check}</button><span class="bn">${esc(t)}</span></li>`).join('')}</ul>` : ''}
  <form class="add" id="addTodo"><label for="todo">Add anything else to the list</label>
    <div><input id="todo" autocomplete="off" enterkeyhint="done" maxlength="40" placeholder="Milk, diapers..."><button class="btn small">Add</button></div></form></section>`;
  if (!shop.items.length) return `${spanSeg}<p class="note">${Object.keys(state.plan).length || state.prep.length ? 'Nothing to buy for these meals. Everything is in the kitchen.' : 'Plan a few dinners on the Tonight screen. What you need shows up here, priced for Walmart and Ingles.'}</p>${mine}`;
  const cheaper = shop.w <= shop.i ? 'Walmart' : 'Ingles', top = Math.max(shop.w, shop.i) || 1;
  const real = shop.items.filter(it => fromReceipt(it.id, 'i')).length, n = shop.items.length;
  const old = (Date.now() - new Date(PRICED_ON + 'T12:00:00')) / 864e5 > 21;
  const cart = shop.items.filter(it => WM[it.id]).map(it => { const w = WM[it.id]; return `${Array.isArray(w) ? w[0] : w}%7C${it.packs * (Array.isArray(w) && w[1] === 'each' ? w[2] : 1)}`; });
  const store = (name, v, win) => `<div class="store${win ? ' win' : ''}"><span>${name}</span><svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><rect class="st-t" width="100" height="14" rx="1.5"/><rect class="st-b" width="${(v / top * 100).toFixed(1)}" height="14" rx="1.5">${calm() ? '' : `<animate attributeName="width" from="0" to="${(v / top * 100).toFixed(1)}" dur=".9s" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/>`}</rect></svg><b>${money(v)}</b></div>`;
  return `${spanSeg}
  <section class="verdict"><h2>${cheaper} is cheaper by about ${money(Math.abs(shop.w - shop.i))}</h2>
    ${store('Walmart', shop.w, shop.w <= shop.i)}${store('Ingles', shop.i, shop.i < shop.w)}
    ${real * 2 < n ? '<p class="note">Most of the Ingles prices are still estimates. Photograph an Ingles receipt to make them real.</p>' : ''}
    <div class="acts">${cart.length ? `<a class="btn wide" href="https://affil.walmart.com/cart/addToCart?items=${cart.join(',')}" target="_blank" rel="noopener">Put ${cart.length === n ? 'it all' : `${cart.length} of ${n}`} in my Walmart cart</a>` : ''}<button class="btn line wide" data-share-list>Send this list</button></div></section>
  ${SECTIONS.map(sec => { const its = shop.items.filter(it => cat(it.id).section === sec); if (!its.length) return '';
    return `<section class="block"><h2>${sec}</h2><ul class="buy">${its.map(it => { const c = cat(it.id), w = price(it.id, 'w') * it.packs, i = price(it.id, 'i') * it.packs;
      return `<li><button class="tick" data-bought="${it.id}" aria-label="Bought ${esc(c.name)}">${ICON.check}</button>${food(it.id, sec)}
        <span class="bn">${esc(c.name.split(',')[0])}${it.packs > 1 ? ` <b>x${Number(it.packs)}</b>` : ''}<small>${esc(c.name.split(',').slice(1).join(',').trim() || c.buy)}${c.name.includes(',') ? `, ${esc(c.buy)}` : ''}</small></span>
        <span class="bp"><span class="${w <= i ? 'win' : ''}">${money(w)}</span><span class="${i < w ? 'win' : ''}">${money(i)}</span></span></li>`; }).join('')}</ul></section>`; }).join('')}
  <p class="note">The top price is Walmart in Eatonton, checked ${PRICED}${old ? ', so some will have moved' : ''}. The one under it is Ingles: ${real ? `${real} of ${n} from your receipts, the rest estimates` : 'all estimates so far'}${gap ? ', set from what your Ingles receipts show' : ''}. Meat goes in the cart as one package, so check the sizes.</p>
  ${mine}`;
}

const TITLES = { home: 'Simmer', recipes: 'Slow cooker', oven: 'Wonder Oven', kitchen: 'Kitchen', list: 'Shopping' };
let shown = ''; // the dish the top of Tonight last showed, so its clip plays when it changes and not on every redraw
function render() {
  const views = { home: homeView, recipes: recipesView, oven: ovenView, kitchen: kitchenView, list: listView };
  const chipsAt = $('#view .chips')?.scrollLeft || 0;
  $('#view').innerHTML = views[tab]();
  if ($('#view .chips')) $('#view .chips').scrollLeft = chipsAt;
  document.body.dataset.tab = tab;
  $('.mark').textContent = TITLES[tab];
  $('#sub').textContent = { home: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), recipes: `${dinners(false).length} dinners`, oven: `${dinners(true).length} dinners and ${SIDES.length} sides`, kitchen: 'What is in the house', list: 'What to buy, and where' }[tab];
  document.querySelectorAll('.tabs button').forEach(b => {
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  const n = shopping().items.length + state.todo.length;
  $('#listCount').hidden = !n;
  $('#listCount').textContent = n;
  if (tab === 'home') {
    steam();
    const box = $('#view .stage'), id = box?.dataset.clip || '';
    if (id && id !== shown) playDish(box, any(id));
    shown = id || shown;
    stayAwake(ovensOn().length > 0 || !$('#sheet').hidden); // the phone stays lit while the oven is on, so the steps are seen
  }
}

// ---------------------------------------------------------------- sheets

let lastFocus = null;
let stale = false; // a sync arrived while a sheet was open or something was being typed
let freshTimer;
function openSheet(html) {
  if ($('#sheet').hidden) {
    lastFocus = document.activeElement;
    if (!calm()) { setTimeout(() => countUp($('#sheet')), 0); $('#sheet').classList.add('fresh'); clearTimeout(freshTimer); freshTimer = setTimeout(() => $('#sheet').classList.remove('fresh'), 1400); }
  }
  $('#sheet').innerHTML = html;
  $('#sheet').hidden = false; $('#scrim').hidden = false;
  $('#sheet').scrollTop = 0;
  document.body.classList.add('locked');
  $('#view').inert = true; document.querySelector('.tabs').inert = true; document.querySelector('.top').inert = true;
  $('#sheet').querySelector('button, input')?.focus({ preventScroll: true });
}
let busy = false; // a request is in flight; its sheet cannot be dismissed
// Keeps the screen from dimming while a recipe is open, so it can be read with messy hands.
let lock = null;
async function stayAwake(on) {
  try {
    if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
    else if (!on && lock) { const l = lock; lock = null; await l.release(); }
  } catch { lock = null; }
}
function closeSheet() {
  if (busy) return;
  stayAwake(ovensOn().length > 0);
  $('#view').inert = false; document.querySelector('.tabs').inert = false; document.querySelector('.top').inert = false;
  $('#sheet').hidden = true; $('#scrim').hidden = true;
  document.body.classList.remove('locked');
  lastFocus?.focus?.({ preventScroll: true });
  if (stale) { stale = false; render(); }
}
const closer = `<div class="closebar"><button class="close" data-close aria-label="Close">Close</button></div>`;

function ingList(r) {
  const k = size(r), half = !r.kind && !r.side && !r.idea;
  return `<h3>What goes in</h3>
  ${half ? `<div class="seg batch" role="group" aria-label="Batch size">${[[0.5, 'Half'], [1, 'Full'], ...(r.oven ? [] : [[1.5, '1 1/2']])].map(([n, l]) => `<button data-size="${n}" data-rid="${r.id}" aria-pressed="${k === n}">${l}</button>`).join('')}</div>
  <p class="note">Feeds ${servings(r)}. ${over(r) >= 1 ? `Your family eats about ${eats()}, so expect ${plural(Math.floor(over(r)), 'serving')} left.` : 'About one dinner for your family.'}${k === 0.5 && !r.oven ? ' A half batch cooks faster: start checking an hour or two early.' : k === 1.5 ? ' Keep the pot no more than two-thirds full.' : ''}</p>` : ''}
  <ul class="ings">${r.ings.map(([iid, amt]) => `<li class="${state.have[iid] ? 'got' : 'need'}">
    ${food(iid, CATALOG[iid][1])}<span><b>${esc(resize(amt, k))}</b>${esc(CATALOG[iid][0])}</span>
    <button class="flip" data-ing="${iid}" data-rid="${r.id}" aria-label="${esc(CATALOG[iid][0])}: ${state.have[iid] ? 'have it. Tap if you do not' : 'need it. Tap if you have it'}">${state.have[iid] ? 'have' : 'need'}</button></li>`).join('')}</ul>
  ${r.ings.some(([iid, amt]) => (iid === 'onion' && /dice|slice/.test(amt)) || (iid === 'garlic' && /mince/.test(amt))) ? '<p class="tip"><b>Faster:</b> ready-diced onion from the produce case and jarred minced garlic both work. Half a teaspoon of jarred garlic is one clove.</p>' : ''}
  <h3>How</h3>
  ${k !== 1 ? '<p class="note">The steps are written for a full batch. Go by the amounts above.</p>' : ''}
  <ol class="steps">${r.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
}

// Rotation and stars, shown on every recipe.
function lovedRow(r) {
  const n = state.rate[r.id] || 0;
  return `<div class="loved">
    <button class="btn ${state.rot[r.id] ? 'brass' : 'line'}" data-rot="${r.id}" aria-pressed="${!!state.rot[r.id]}">${ICON.turn} <span>${state.rot[r.id] ? 'On rotation' : 'Put on rotation'}</span></button>
    <div class="rate" role="group" aria-label="Rate this meal out of five">${[1, 2, 3, 4, 5].map(k =>
      `<button data-rate="${k}" data-rid="${r.id}" aria-pressed="${k <= n}" aria-label="${k} ${k === 1 ? 'star' : 'stars'}">${k <= n ? '★' : '☆'}</button>`).join('')}</div>
  </div>
  <div class="kidrow" role="group" aria-label="Did ${KID} eat it?"><span>Did ${KID} eat it?</span>
    <button class="flip" data-kid="yes" data-rid="${r.id}" aria-pressed="${state.kid[r.id] === 'yes'}">Yes</button>
    <button class="flip" data-kid="no" data-rid="${r.id}" aria-pressed="${state.kid[r.id] === 'no'}">Not really</button></div>`;
}
const ideaActs = r => r.own
  ? `${r.oven && ownCooker !== 'oven' ? '<p class="little">This one cooks in the oven, so it goes on the Wonder Oven shelf.</p>' : ''}
    <div class="acts two"><button class="btn brass" data-keep-idea="${r.id}" data-rot-too>Keep it and put it on rotation</button><button class="btn line" data-keep-idea="${r.id}">Just keep it</button></div>
    <button class="link" data-own="${ownCooker}">Not right, start over</button>`
  : `<div class="acts two"><button class="btn" data-keep-idea="${r.id}">Keep this recipe</button><button class="btn line" data-back-ideas>Back to the ideas</button></div>`;
const heads = r => (r.note ? `<p class="little warn"><b>Heads up.</b> ${esc(r.note)}</p>` : '');
const unproven = r => `${r.own
  ? `<p class="safe">This is your own recipe, put into Simmer's format. Check it against the original the first time you make it.</p>`
  : r.mine || r.idea ? `<p class="safe">This one was written on request and has not been test-cooked. Check the times the first time you make it. Chicken and turkey are done at 165°F, ground meat at 160°F, pork and beef roasts at 145°F.</p>` : ''}`;
// Notes the family leaves on a recipe, and a way to send the recipe to someone.
const notesBlock = r => r.idea ? '' : `<form class="add notes" id="noteForm" data-rid="${r.id}"><label for="noteText">Notes for next time</label>
  <textarea id="noteText" rows="2" maxlength="300" placeholder="More garlic. Halve the salt.">${esc(state.notes[r.id] || '')}</textarea><button class="btn small">Save note</button></form>
  <button class="link" data-share-recipe="${r.id}">Send this recipe to someone</button>`;
const listOf = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');
// How to make a dinner ahead as a freezer pack, for the dinners that freeze well raw.
function packBlock(r) {
  if (!r.pack || r.idea) return '';
  const out = listOf(r.pack.map(id => soft(CATALOG[id][0].split(',')[0]))), have = state.packs[r.id], on = state.prep.includes(r.id);
  return `<details class="more"><summary>Make it a freezer pack</summary>
  <p class="blurb">Put everything raw into a gallon freezer bag${out ? `, except the ${esc(out)}` : ''}. Press the air out, write the name and date on it, and freeze it flat. It keeps 3 months. Thaw it in the fridge for ${thawDays(r) > 1 ? 'two nights' : 'a full night'}, on a plate, and cook it only once it has thawed all the way${out ? `. Add the ${esc(out)} on the day` : ''}.</p>
  ${have ? `<p class="little"><b>One is in the freezer,</b> frozen ${shortDate(have)}. The shopping list only asks for what stays out of the bag.</p>` : ''}
  <div class="acts two"><button class="btn line" data-prep="${r.id}">${on ? 'Take off weekend prep' : 'Add to weekend prep'}</button><button class="btn line" data-froze="${r.id}">${have ? 'I froze another' : 'I froze a pack'}</button></div></details>`;
}
function frozeSheet(id) {
  const r = recipe(id);
  const used = r.ings.filter(([iid]) => !r.pack.includes(iid) && !cat(iid).staple && state.have[iid]);
  openSheet(`${closer}
  <h2 id="sheetTitle">One for the freezer</h2>
  <p class="blurb">${used.length ? 'Anything ticked here went into the bag and comes off the kitchen list.' : 'It goes on the Made and waiting list.'}</p>
  <ul class="found">${used.map(([iid]) => `<li><label><input type="checkbox" data-used="${iid}" ${['Meat', 'Produce', 'Cans and jars'].includes(cat(iid).section) ? 'checked' : ''}>
    <span>${esc(CATALOG[iid][0])}</span></label></li>`).join('')}</ul>
  <button class="btn wide" data-froze-done="${id}">Done</button>`);
}
const dropper = r => r.mine ? `<div class="foot mine"><button class="link" data-edit="${r.id}">Edit this recipe</button><button class="link drop" data-drop="${r.id}">Remove this recipe</button></div>` : '';

const shots = r => (r.idea || !API ? '' : `<div class="shots"><button class="link" data-shot="${r.id}">${state.photos[r.id] ? 'Retake my photo' : 'Use my own photo'}</button>${state.photos[r.id] ? `<button class="link" data-unshot="${r.id}">Go back to the picture</button>` : ''}</div>`);
const topOf = r => `<div class="stage" data-clip="${r.id}">${pic(r, true)}</div><h2 id="sheetTitle">${esc(r.name)}</h2>`;
// Opens a recipe with its clip playing. Redrawing the same recipe (after a tap inside it) leaves the picture still.
let onSheet = '';
function openRecipe(r, html) {
  const again = !$('#sheet').hidden && onSheet === r.id;
  openSheet(html); onSheet = r.id; $('#sheet').dataset.kind = vessel(r); stayAwake(true);
  if (!again) playDish($('#sheet .stage'), r);
}
function prepSheet(r) {
  const on = state.prep.includes(r.id), made = state.stash[r.id];
  openRecipe(r, `${closer}${topOf(r)}
  <p class="facts">${esc(r.method)}. Makes ${esc(r.makes)}.${r.prep ? ` About ${r.prep} minutes hands-on.` : ''}${madeText(r.id) ? ' ' + madeText(r.id) + '.' : ''}</p>
  <p class="blurb">${esc(r.blurb)}</p>${heads(r)}
  ${r.idea ? ideaActs(r) : `<div class="acts even">
    <button class="btn ${on ? 'line' : ''}" data-prep="${r.id}">${on ? 'Take off weekend prep' : 'Add to weekend prep'}</button>
    <button class="btn line" data-made="${r.id}">${made ? 'Made another batch' : 'I made a batch'}</button>
  </div>`}
  ${r.oven && r.mode && r.temp && r.mins ? `<h3>Set the oven</h3>${dials(r)}` : ''}
  ${ingList(r)}
  <p class="tip"><b>Keeping it:</b> ${esc(r.keeps)} Cool completely before it goes in a bag or box.</p>
  <p class="tip"><b>For ${KID}:</b> ${esc(r.little)}</p>
  ${r.idea ? '' : `<h3>What did you think?</h3>${lovedRow(r)}`}
  ${unproven(r)}${notesBlock(r)}${shots(r)}${dropper(r)}`);
}

// The numbers on one dinner, and why it does or does not suit right now.
function whyBlock(r) {
  const f = fit(r), n = timesMade(r.id), left = (dinnerAt() - Date.now()) / HOUR;
  return `<h3>By the numbers</h3><div class="sstats">
    <div><b>${money(costOf(r))}</b><small>a serving</small></div>
    <div><b data-count="${r.protein}" data-suffix=" g">${r.protein} g</b><small>protein</small></div>
    <div><b data-count="${n}">${n}</b><small>${n === 1 ? 'time made' : 'times made'}</small></div>
    <div><b data-count="${f.score}">${f.score}</b><small>fit out of 99</small></div>
  </div>${reasons(r, f, left > 0 ? left : 99)}`;
}
// Low or high for a slow cooker dinner, with the time it has to go in for each.
function heatPick(r) {
  if (r.oven || !highHours(r)) return '';
  const T = dinnerAt(), by = h => clock(new Date(T - h * HOUR));
  return `<div class="seg heat" role="group" aria-label="Low or high"><button data-heat="low" data-rid="${r.id}" aria-pressed="${!onHigh(r)}"><b>Low, ${hrs(r.hours)}</b><small>In by ${by(r.hours)}</small></button>
    <button data-heat="high" data-rid="${r.id}" aria-pressed="${onHigh(r)}"><b>High, about ${hrs(highHours(r))}</b><small>In by ${by(highHours(r))}</small></button></div>
  ${onHigh(r) ? '<p class="tip"><b>On high:</b> cookers vary, so check it with a thermometer. Chicken is done at 165°F, and a roast is ready when it pulls apart easily. Low is gentler on chicken breast.</p>' : ''}`;
}
// Vegetables for the oven that finish with this dinner. Tapping one adds it to the night this dinner is planned for.
function goesWith(r) {
  if (r.oven || r.idea) return '';
  const d = days(14).find(x => state.plan[x.key] === r.id), cur = d && state.sides[d.key];
  return `<h3>Goes with, in the oven</h3><ul class="sides">${bestSides(r).slice(0, 5).concat(cur && !bestSides(r).slice(0, 5).some(x => x.id === cur) ? [sideOf(cur)] : []).map(x => `<li><button data-addside="${x.id}" data-day="${d ? d.key : ''}" data-rid="${r.id}" aria-pressed="${cur === x.id}">${pic(x)}<b>${esc(x.name)}</b><small>${x.mins} min</small></button></li>`).join('')}</ul>
  <p class="note">${d ? `Tap one to add it to ${d.i === 0 ? 'tonight' : dayName(d)}. ` : 'Plan this dinner first, then tap one to add it. '}It finishes when the pot does.</p>`;
}
function recipeSheet(id) {
  const r = recipe(id);
  if (!r) return closeSheet();
  if (r.kind) return prepSheet(r);
  openRecipe(r, `${closer}${topOf(r)}
  <p class="facts">${r.oven ? `Wonder Oven, ${r.mins} minutes${r.gear ? ` in the ${esc(r.gear)}` : ''}` : `Slow cooker, ${hrs(r.hours)} on low`}${r.prep ? `, after ${r.prep} minutes of prep` : ''}. Feeds ${servings(r)}.${madeText(r.id) ? ' ' + madeText(r.id) + '.' : ''}</p>
  <p class="blurb">${esc(r.blurb)}</p>${heads(r)}
  ${r.idea ? ideaActs(r) : `
  <h3>Cook it on</h3>
  <div class="chips wrap">${days(14).map(d => `${d.i === 7 ? '</div><details class="more"><summary>Next week</summary><div class="chips wrap">' : ''}<button class="chip" data-plan="${d.key}" data-id="${r.id}" aria-pressed="${state.plan[d.key] === r.id}">${d.i < 2 ? dayName(d) : dayShort(d)}${state.plan[d.key] && state.plan[d.key] !== r.id ? '<small> taken</small>' : ''}</button>`).join('')}</div></details>
  ${heatPick(r)}`}
  ${r.oven ? `<h3>Set the oven</h3>${dials(r)}` : ''}
  ${ingList(r)}
  <p class="tip"><b>For ${KID}:</b> ${esc(r.little)} Salt the grown-up plates at the table.</p>
  <p class="tip"><b>Thaw first:</b> ${r.oven ? 'thaw meat in the fridge. The dials are close but not exact, so a meat thermometer is the sure check.' : `meat goes in thawed, never frozen. ${r.hours >= 8 ? 'Most slow cookers switch to warm on their own, so a long work day is fine.' : 'If you will be out longer than this, set it to switch to warm.'}`}</p>
  ${goesWith(r)}
  ${r.idea ? '' : `<h3>What did you think?</h3>${lovedRow(r)}${whyBlock(r)}`}
  ${packBlock(r)}
  ${unproven(r)}${notesBlock(r)}${shots(r)}${dropper(r)}`);
}
function sideSheet(id) {
  const r = sideOf(id); if (!r) return closeSheet();
  const pots = days(14).filter(d => { const p = recipe(state.plan[d.key]); return p && !p.oven; });
  openRecipe(r, `${closer}${topOf(r)}
  <p class="facts">Wonder Oven, ${r.mins} minutes in the ${esc(r.gear)}, after ${r.prep} minutes of prep. Feeds ${r.serves}.</p>
  <h3>Add it to a slow cooker night</h3>
  ${pots.length ? `<div class="chips wrap">${pots.map(d => `<button class="chip" data-addside="${r.id}" data-day="${d.key}" aria-pressed="${state.sides[d.key] === r.id}">${d.i < 2 ? dayName(d) : dayShort(d)}, ${esc(soft(recipe(state.plan[d.key]).name))}</button>`).join('')}</div>` : '<p class="note">No slow cooker dinners are planned yet. Plan one, and this can go with it.</p>'}
  <h3>Set the oven</h3>${dials(r)}
  ${ingList(r)}
  <p class="tip"><b>For ${KID}:</b> ${esc(r.little)}</p>`);
}
function pickSideSheet(key) {
  const d = days().find(x => x.key === key), r = d && recipe(state.plan[key]); if (!r || r.oven) return closeSheet();
  openSheet(`${closer}<h2 id="sheetTitle">A side for ${d.i === 0 ? 'tonight' : dayName(d)}</h2><p class="blurb">Made in the Wonder Oven, timed to finish with the ${esc(soft(r.name))}.</p>
  <ul class="cards">${bestSides(r).map(x => `<li><button class="tile oven" data-addside="${x.id}" data-day="${key}" data-close-after aria-pressed="${state.sides[key] === x.id}"><span class="plate">${pic(x)}</span><span class="name">${esc(x.name)}</span><span class="how"><i class="v">${ICON.oven}</i>${x.mins} min</span><span class="stock ${x.ings.every(([i]) => state.have[i]) ? 'ok' : ''}">${x.ings.every(([i]) => state.have[i]) ? 'Have everything' : `${x.ings.filter(([i]) => !state.have[i]).length} to buy`}</span></button></li>`).join('')}</ul>
  ${state.sides[key] ? btn('No side', `data-addside="" data-day="${key}" data-close-after`, 'btn line wide') : ''}`);
}

function pickSheet(key) {
  const d = days().find(x => x.key === key);
  if (!d) return closeSheet(); // the day rolled over while this was open
  const cur = state.plan[key];
  const byStock = (a, b) => missing(a).length - missing(b).length || b.protein - a.protein;
  const rot = onRotation().sort(byStock), rest = dinners(false).filter(r => !state.rot[r.id]).sort(byStock), oven = dinners(true).filter(r => !state.rot[r.id]).sort(byStock);
  const row = r => recipeRow(r, `data-plan="${key}" data-id="${r.id}" ${cur === r.id ? 'aria-current="true"' : ''}`);
  const p = recipe(cur);
  openSheet(`${closer}
  <h2 id="sheetTitle">${d.i === 0 ? 'Dinner tonight' : 'Dinner ' + (d.i === 1 ? 'tomorrow' : 'on ' + dayName(d))}</h2>
  <div class="acts even">
    ${rot.length ? btn('Surprise me', `data-spin="${key}"`, 'btn') : ''}
    <button class="btn line" data-plan="${key}" data-id="@leftovers" ${cur === '@leftovers' ? 'aria-current="true"' : ''}>Leftovers</button>
    <button class="btn line" data-plan="${key}" data-id="@out" ${cur === '@out' ? 'aria-current="true"' : ''}>Eating out</button>
    ${cur ? `<button class="btn line" data-slide="${key}">Move a day later</button><button class="btn line" data-plan="${key}" data-id="">Clear this night</button>` : ''}
    ${p && !p.oven ? btn(state.sides[key] ? 'Change the side' : 'Add an oven side', `data-pickside="${key}"`, 'btn line') : ''}
  </div>
  ${rot.length ? `<h3>On rotation</h3><ul class="cards">${rot.map(row).join('')}</ul>` : ''}
  <h3>Slow cooker</h3><p class="note">Fewest things to buy first.</p>
  <ul class="cards">${rest.map(row).join('')}</ul>
  <h3>Wonder Oven</h3>
  <ul class="cards">${oven.map(row).join('')}</ul>
  ${ownCard(false)}`);
}

// Choosing Leftovers asks which meal they are from, listing this week's dinners and the most recent ones first.
function leftSheet(key) {
  const d = days().find(x => x.key === key);
  if (!d) return closeSheet(); // the day rolled over while this was open
  const recent = [...new Set([...days().filter(x => x.i < d.i).reverse().map(x => state.plan[x.key]), ...[...state.log].reverse().map(l => l.id)])]
    .map(recipe).filter(r => r && !r.kind && !r.idea);
  const rest = allDinners().filter(r => !recent.includes(r)).sort((a, b) => a.name.localeCompare(b.name));
  const row = r => `<li><button class="tile ${vessel(r)}" data-left="${key}" data-id="${r.id}" ${state.left[key] === r.id ? 'aria-current="true"' : ''}><span class="plate">${pic(r)}</span><span class="name">${esc(r.name)}</span>${madeText(r.id) ? `<span class="how">${madeText(r.id)}</span>` : ''}</button></li>`;
  openSheet(`${closer}
  <h2 id="sheetTitle">Leftovers from what?</h2>
  <button class="btn line wide" data-left="${key}" data-id="">Just leftovers, do not name a meal</button>
  ${recent.length ? `<h3>This week and lately</h3><ul class="cards">${recent.map(row).join('')}</ul><h3>Everything else</h3>` : ''}
  <ul class="cards">${rest.map(row).join('')}</ul>`);
}

let leftN = 0; // servings left over, while the dinner-is-served sheet is open
function servedSheet(id) {
  const r = recipe(id);
  const used = r.ings.filter(([iid]) => !cat(iid).staple && state.have[iid]);
  leftN = Math.floor(over(r));
  openSheet(`${closer}
  <h2 id="sheetTitle">Enjoy dinner</h2>
  <p class="blurb">How was the ${esc(soft(r.name))}? Rate it, and put it on rotation if you would make it again.</p>
  ${lovedRow(r)}
  <h3>How much is left?</h3>
  <div class="stepper"><button data-leftn="-1" aria-label="One less">−</button><b id="leftN">${leftN}</b><button data-leftn="1" aria-label="One more">+</button><span>servings for the fridge. Simmer will remind you to eat them within three days.</span></div>
  <h3>What got used up?</h3>
  <p class="note">${used.length ? 'Anything ticked comes off the kitchen list.' : 'Nothing to clear from the kitchen list.'}</p>
  <ul class="found">${used.map(([iid]) => `<li><label><input type="checkbox" data-used="${iid}" ${['Meat', 'Produce', 'Cans and jars'].includes(cat(iid).section) ? 'checked' : ''}>
    ${food(iid, cat(iid).section)}<span>${esc(CATALOG[iid][0])}</span></label></li>`).join('')}</ul>
  <button class="btn wide" data-clear="${id}">Done</button>`);
}

// ---------------------------------------------------------------- new ideas

let ideasKind = 'dinner';
function fromIdea(x, kind) {
  const items = {}, ings = [], seen = new Set();
  for (const g of x.ings) {
    let id = CATALOG[g.id] ? g.id : 'x_' + slug(g.name);
    if (!id || id === 'x_' || seen.has(id)) continue;
    seen.add(id);
    if (id.startsWith('x_')) items[id] = CATALOG[id] || [g.name, g.section, g.walmart, g.ingles, g.buy];
    ings.push(g.packs > 1 ? [id, g.amount, g.packs] : [id, g.amount]);
  }
  // The oven's manual forbids paper inside it, whatever a recipe from elsewhere says.
  const paper = x.cooker === 'oven' && /parchment|baking paper|paper (liner|cup)|silicone/i.test((x.steps || []).join(' ')) ? 'Skip the parchment or paper: this oven cannot have any inside. Oil the pan well instead.' : '';
  const said = [paper, x.note].filter(Boolean).join(' ').slice(0, 260), cues = (Array.isArray(x.cues) ? x.cues : []).filter(c => Array.isArray(c) && c[0] > 0 && c[0] < x.mins && typeof c[1] === 'string').slice(0, 3).map(c => [Math.round(c[0]), c[1].slice(0, 120)]);
  const base = { id: 'm_' + slug(x.name) + '_' + Math.random().toString(36).slice(2, 6), name: x.name, blurb: x.blurb, ings, steps: x.steps, little: x.little, look: x.look,
    ...(Number.isFinite(x.prep) ? { prep: x.prep } : {}), ...(x.own ? { own: true } : {}), ...(said ? { note: said } : {}), ...(cues.length ? { cues } : {}) };
  const oven = x.cooker === 'oven' && MODES.includes(x.mode) && Number.isFinite(x.temp) && Number.isFinite(x.mins)
    ? { oven: true, mode: x.mode, temp: x.temp, mins: x.mins, ...(x.steam ? { steam: true } : {}), ...(x.gear ? { gear: String(x.gear).slice(0, 40) } : {}) } : {};
  const recipeOut = kind === 'dinner'
    ? { ...base, ...oven, hours: oven.oven ? Math.round((x.mins + 5) / 60 * 100) / 100 : x.hours, serves: x.serves, protein: x.protein }
    : { ...base, ...(x.cooker === 'oven' ? { oven: true, ...oven } : {}), kind, method: x.method, makes: x.makes, keeps: x.keeps };
  return { recipe: recipeOut, items };
}

let ideasOven = false;
async function askIdeas(kind, oven = false) {
  ideasKind = kind; ideasOven = oven;
  const what = kind === 'dinner' ? 'dinners' : kind === 'breakfast' ? 'breakfasts' : 'snacks';
  if (!API) return openSheet(`${closer}<h2 id="sheetTitle">New ideas are not switched on yet</h2>`);
  busy = true;
  openSheet(`<h2 id="sheetTitle">Writing three new ${oven ? 'Wonder Oven ' : ''}${what}</h2><p class="blurb">To your rules: healthy, no added sugar, low prep, few ingredients. About 20 seconds.</p><div class="working" aria-hidden="true"></div>`);
  try {
    if (!state.base) await push();
    const same = RECIPES.filter(r => !r.idea && !!r.oven === oven && (kind === 'dinner' ? !r.kind : oven ? !!r.kind : r.kind === kind));
    const res = await fetch(API + '/ideas', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        house: state.house, kind, cooker: oven ? 'oven' : 'slow', catalog: Object.keys(CATALOG).map(id => ({ id, name: CATALOG[id][0] })),
        have: Object.keys(state.have).filter(id => CATALOG[id] && !CATALOG[id][5]),
        avoid: [...same, ...ideas.map(i => i.recipe)].map(r => r.name),
        loved: same.filter(r => state.rot[r.id] || state.rate[r.id] >= 4).map(r => r.name),
        looks: (same.some(r => LOOKS.includes(r.id)) ? same : RECIPES).filter(r => !r.idea && LOOKS.includes(r.id)).map(r => ({ id: r.id, name: r.name })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(data.recipes) || !data.recipes.length) { const err = new Error(data.error || 'No ideas came back. Try again.'); err.final = res.status === 429; throw err; }
    ideas = data.recipes.map(x => fromIdea({ ...x, cooker: oven ? 'oven' : 'slow' }, oven && kind !== 'dinner' ? (['breakfast', 'snack'].includes(x.kind) ? x.kind : kind) : kind)).filter(i => i.recipe.ings.length >= 2);
    hydrate(); busy = false;
    ideasSheet();
  } catch (e) {
    busy = false;
    openSheet(`${closer}<h2 id="sheetTitle">No ideas this time</h2>
      <p class="blurb">${esc(e.message && !/fetch/i.test(e.message) ? e.message : 'Check the connection and try again.')}</p>
      ${e.final ? '<button class="btn wide" data-close>OK</button>' : `<button class="btn wide" data-ideas="${kind}" ${oven ? 'data-oven' : ''}>Try again</button>`}`);
  }
}
function ideasSheet() {
  const list = RECIPES.filter(r => r.idea);
  if (!list.length) return closeSheet();
  if (list.every(r => r.own)) return recipeSheet(list[0].id);
  openSheet(`${closer}
  <h2 id="sheetTitle">${list.length === 1 ? 'One new idea' : list.length + ' new ideas'}</h2>
  <p class="blurb">Written just now and not test-cooked. Open one to read it, and keep the ones you like.</p>
  <ul class="cards">${list.map(r => recipeRow(r, `data-open="${r.id}"`)).join('')}</ul>
  <button class="btn line wide" data-ideas="${ideasKind}" ${ideasOven ? 'data-oven' : ''}>Try three more</button>`);
}
// The family's own recipe, from a photo of the card or page, a link to a website or pin, or pasted in.
let ownMode = false, ownCooker = 'slow';
function ownSheet(msg = '', cooker = ownCooker) {
  ownCooker = cooker === 'oven' ? 'oven' : 'slow';
  const oven = ownCooker === 'oven';
  openSheet(`${closer}<h2 id="sheetTitle">${oven ? 'Add a Wonder Oven recipe' : 'Add a recipe of your own'}</h2>
    <p class="blurb">${oven ? `A dinner made in the oven, air fryer or on a sheet pan, or something for ${KID}. Simmer sets the three dials for it` : `A slow cooker dinner, or a breakfast or snack for ${KID}. An oven or air fryer recipe goes on the Wonder Oven shelf`}, and keeps your ingredients, amounts and times as they are.</p>
    ${msg ? `<p class="little warn">${esc(msg)}</p>` : ''}
    <form class="add" id="linkForm"><label for="ownLink">Paste a link: a recipe website or a Pinterest pin</label>
      <div><input id="ownLink" type="url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="https://"><button class="btn small">Get it</button></div></form>
    <button class="btn wide" data-own-photo>Photograph the card or page</button>
    <form class="add notes" id="ownForm"><label for="ownText">Or type it the way you make it</label>
      <textarea id="ownText" rows="6" maxlength="6000" placeholder="${oven ? 'Chicken thighs, potatoes, lemon, garlic. 400 for 30 min.' : 'Mom\'s chili: 2 lb ground turkey browned, 2 cans beans, salsa, cumin. 6 hours on low.'}"></textarea><button class="btn small">Read it</button></form>
    <p class="safe">Short is fine. Simmer fills in the shopping details and prices, and you can edit anything after.</p>`);
}
async function readOwn(payload) {
  busy = true;
  openSheet(`<h2 id="sheetTitle">${payload.url ? 'Getting the recipe from that page' : 'Reading your recipe'}</h2><p class="blurb">About 15 seconds.</p><div class="working" aria-hidden="true"></div>`);
  try {
    if (!API) throw new Error('Adding your own recipes is not switched on yet.');
    if (!state.base) await push();
    const res = await fetch(API + '/recipe', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ house: state.house, cooker: ownCooker, ...payload, catalog: Object.keys(CATALOG).map(id => ({ id, name: CATALOG[id][0] })),
        looks: RECIPES.filter(r => !r.idea && LOOKS.includes(r.id)).map(r => ({ id: r.id, name: r.name })) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(data.recipes) || !data.recipes.length) throw new Error(data.error || 'That could not be read. Try again.');
    ideas = data.recipes.map(x => fromIdea({ ...x, own: true }, ['breakfast', 'snack'].includes(x.kind) ? x.kind : 'dinner')).filter(i => i.recipe.ings.length >= 2);
    if (!ideas.length) throw new Error('That did not read as a recipe. Check it shows the ingredients and the steps.');
    hydrate(); busy = false;
    recipeSheet(ideas[0].recipe.id);
  } catch (e) {
    busy = false;
    ownSheet(e.message && !/fetch/i.test(e.message) ? e.message : 'Check the connection and try again.');
  }
}
// Changing one of the family's own recipes: name, numbers, amounts, steps. Ingredients can be taken out.
function editSheet(id) {
  const r = state.mine.find(x => x.id === id);
  if (!r) return closeSheet();
  const num = (k, label, v, min, max, step = 1) => `<label class="field"><span>${label}</span><input type="number" inputmode="decimal" id="e_${k}" value="${v ?? ''}" min="${min}" max="${max}" step="${step}"></label>`;
  openSheet(`${closer}<h2 id="sheetTitle">Edit ${esc(r.name)}</h2>
  <form class="edit" id="editForm" data-rid="${esc(r.id)}">
    <label class="field wide"><span>Name</span><input id="e_name" maxlength="60" value="${esc(r.name)}"></label>
    <label class="field wide"><span>One line about it</span><input id="e_blurb" maxlength="200" value="${esc(r.blurb || '')}"></label>
    <div class="fields">
    ${r.kind ? `<label class="field wide"><span>How it is made</span><input id="e_method" maxlength="60" value="${esc(r.method || '')}"></label><label class="field wide"><span>Makes</span><input id="e_makes" maxlength="40" value="${esc(r.makes || '')}"></label>`
      : r.oven ? `<label class="field"><span>Mode</span><select id="e_mode">${MODES.map(m => `<option ${m === r.mode ? 'selected' : ''}>${m}</option>`).join('')}</select></label>${num('temp', 'Temp °F', r.temp, 200, 450, 5)}${num('mins', 'Minutes', r.mins, 1, 120)}
        <label class="field check"><input type="checkbox" id="e_steam" ${r.steam ? 'checked' : ''}><span>Use steam</span></label>`
      : num('hours', 'Hours on low', r.hours, 1, 12, 0.5)}
    ${r.kind ? '' : num('serves', 'Serves', r.serves, 1, 12) + num('protein', 'Protein g', r.protein, 0, 80)}
    ${num('prep', 'Prep minutes', r.prep, 0, 90)}
    </div>
    <h3>What goes in</h3>
    <ul class="editings">${r.ings.map(([iid, amt], n) => `<li data-n="${n}"><span>${esc(CATALOG[iid]?.[0] || iid)}</span><input aria-label="How much ${esc(CATALOG[iid]?.[0] || '')}" maxlength="40" value="${esc(amt)}"><button type="button" class="swap" data-unings="${n}" aria-label="Take out ${esc(CATALOG[iid]?.[0] || '')}">Remove</button></li>`).join('')}</ul>
    <label class="field wide"><span>Steps, one per line</span><textarea id="e_steps" rows="6" maxlength="2000">${esc(r.steps.join('\n'))}</textarea></label>
    <label class="field wide"><span>For ${KID}</span><input id="e_little" maxlength="200" value="${esc(r.little || '')}"></label>
    <button class="btn wide">Save changes</button>
  </form>`);
}
function saveEdit(form) {
  const r = state.mine.find(x => x.id === form.dataset.rid);
  if (!r) return closeSheet();
  const v = k => form.querySelector('#e_' + k)?.value?.trim() ?? '';
  const n = (k, lo, hi, was) => { const x = parseFloat(v(k)); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : was; };
  const name = v('name').slice(0, 60);
  if (!name) return toast('Give it a name');
  const steps = v('steps').split('\n').map(t => t.trim()).filter(Boolean).slice(0, 12).map(t => t.slice(0, 300));
  if (!steps.length) return toast('Add at least one step');
  const ings = [...form.querySelectorAll('.editings li')].filter(li => !li.hidden).map(li => { const g = r.ings[+li.dataset.n]; return g.length > 2 ? [g[0], li.querySelector('input').value.trim().slice(0, 40) || g[1], g[2]] : [g[0], li.querySelector('input').value.trim().slice(0, 40) || g[1]]; });
  if (ings.length < 2) return toast('A recipe needs at least two ingredients');
  Object.assign(r, { name, blurb: v('blurb').slice(0, 200), little: v('little').slice(0, 200) || r.little, steps, ings, prep: Math.round(n('prep', 0, 90, r.prep || 0)) });
  if (r.kind) Object.assign(r, { method: v('method').slice(0, 60) || r.method, makes: v('makes').slice(0, 40) || r.makes });
  else {
    Object.assign(r, { serves: Math.round(n('serves', 1, 12, r.serves)), protein: Math.round(n('protein', 0, 80, r.protein)) });
    if (r.oven) {
      Object.assign(r, { mode: MODES.includes(v('mode')) ? v('mode') : r.mode, temp: Math.round(n('temp', 200, 450, r.temp)), mins: Math.round(n('mins', 1, 120, r.mins)), steam: !!form.querySelector('#e_steam')?.checked });
      r.hours = Math.round((r.mins + 5) / 60 * 100) / 100;
    } else r.hours = n('hours', 1, 12, r.hours);
  }
  const used = new Set(state.mine.flatMap(x => x.ings.map(g => g[0])));
  for (const k of Object.keys(state.items)) if (!used.has(k)) delete state.items[k];
  note(`edited the ${soft(name)} recipe`);
  tidy(); save(); render(); recipeSheet(r.id);
  toast('Saved');
}
function keepIdea(id, rot = false) {
  const n = ideas.findIndex(i => i.recipe.id === id);
  if (n < 0) return;
  const [it] = ideas.splice(n, 1);
  note(`${it.recipe.own ? 'added a family recipe' : 'kept a new recipe'}: ${it.recipe.name}${rot ? ', on rotation' : ''}`);
  state.mine.push(it.recipe);
  if (rot && !it.recipe.kind) state.rot[id] = true;
  Object.assign(state.items, it.items);
  if (it.recipe.oven) { tab = 'oven'; ovenKind = it.recipe.kind ? 'kid' : 'dinner'; }
  else if (tab === 'oven' || tab === 'recipes') { tab = 'recipes'; shelfKind = it.recipe.kind || 'dinner'; }
  hydrate(); save(); render();
  if (RECIPES.some(r => r.idea) && !it.recipe.own) ideasSheet(); else { ideas = ideas.filter(i => !i.recipe.own); hydrate(); recipeSheet(id); }
  toast(rot && !it.recipe.kind ? 'Kept and on rotation' : `Kept. It is on the ${it.recipe.oven ? 'Wonder Oven' : ''} shelf now.`.replace('the  shelf', 'the shelf'));
}
function dropMine(id) {
  state.mine = state.mine.filter(r => r.id !== id);
  const used = new Set(state.mine.flatMap(r => r.ings.map(g => g[0])));
  for (const k of Object.keys(state.items)) if (!used.has(k)) { delete state.items[k]; delete state.have[k]; }
  delete state.rot[id]; delete state.rate[id]; delete state.kid[id]; delete state.notes[id];
  tidy(); save(); closeSheet(); render();
  toast('Recipe removed');
}

// Plans a random rotation dinner for a night, skipping ones already on this week when it can.
function spin(key, from = '') {
  const all = days();
  if (key === 'next') { const open = all.slice(0, 7).find(d => !state.plan[d.key] && !(d.i === 0 && (cookingNow() || (dinnerAt() - Date.now()) / 36e5 < 4))); if (!open) return toast('Every night already has a plan'); key = open.key; }
  if (!all.some(d => d.key === key)) { closeSheet(); return; }
  if (key === today() && cookingNow()) return toast('Tonight\'s dinner is already in the pot');
  const planned = new Set(Object.values(state.plan));
  let pool = onRotation(from === 'oven' ? true : from === 'slow' ? false : null).filter(r => r.id !== state.plan[key]);
  if (pool.some(r => daysSince(r.id) > 14)) pool = pool.filter(r => daysSince(r.id) > 14);
  if (pool.some(r => !planned.has(r.id))) pool = pool.filter(r => !planned.has(r.id));
  if (!pool.length) return toast(from === 'oven' ? 'Nothing else from the Wonder Oven is on rotation yet' : 'Nothing else is on rotation yet');
  const r = pool[Math.floor(Math.random() * pool.length)];
  const d = all.find(x => x.key === key);
  const land = () => {
    busy = false;
    state.plan[key] = r.id; delete state.sides[key];
    if (key === today() && state.cooking && state.cooking.id !== r.id) state.cooking = null;
    note(`planned ${r.name} for ${d.i === 0 ? 'tonight' : d.i === 1 ? 'tomorrow' : dayName(d)}`);
    justPlanned(key);
    save(); closeSheet(); render();
    toast(`${r.name} for ${d.i === 0 ? 'tonight' : d.i === 1 ? 'tomorrow' : dayName(d)}`);
  };
  if (calm()) return land();
  // A slot-machine reel: the rotation spins past and stops on the one it picked.
  const deck = onRotation(from === 'oven' ? true : from === 'slow' ? false : null);
  const strip = [];
  for (let n = 0; n < 11; n++) { let x; do { x = deck[Math.floor(Math.random() * deck.length)]; } while (deck.length > 1 && x === strip[n - 1]); strip.push(x); }
  if (strip[10] === r && deck.length > 1) strip[10] = deck.find(x => x !== r);
  strip.push(r);
  busy = true;
  openSheet(`<h2 id="sheetTitle">Spinning the rotation for ${d.i === 0 ? 'tonight' : d.i === 1 ? 'tomorrow' : dayName(d)}</h2>
    <div class="reel" aria-hidden="true"><ul class="strip">${strip.map(x => `<li>${pic(x)}<span>${esc(x.name)}</span></li>`).join('')}</ul></div>
    <p class="blurb landed">${esc(r.name)}</p>`);
  setTimeout(land, 2800);
}

// ---------------------------------------------------------------- photos

let snapKind = 'pantry';
let shotFor = ''; // the recipe a dish photo is being taken for

async function saveShot(id, file) {
  try {
    const b64 = await shrink(file, 900);
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const res = await fetch(`${API}/photo/${state.house}/${id}`, { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: bytes });
    if (!res.ok) throw new Error();
    state.photos[id] = Date.now();
    save(); render();
    if (!$('#sheet').hidden) recipeSheet(id);
    toast('Your photo is on this recipe now');
  } catch { toast('That photo could not be saved. Try again.'); }
}

// ---------------------------------------------------------------- morning reminder (a notification, sent by the server)

const pushIsOn = () => { try { return localStorage.getItem('simmer.push') === '1'; } catch { return false; } };
const notePush = on => { try { localStorage.setItem('simmer.push', on ? '1' : '0'); } catch { /* no storage */ } };
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const swUrl = () => `sw.js?api=${encodeURIComponent(API)}&house=${state.house}`;
async function pushState() {
  if (!canPush()) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}
// If this phone has the reminder on, make sure the server and the background helper know the current kitchen.
async function resub(oldCode = '') {
  try {
    const sub = await pushState();
    if (!sub) return;
    const post = (what, code) => fetch(`${API}/push/${what}/${code}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
    if (oldCode && oldCode !== state.house) await post('unsub', oldCode);
    await navigator.serviceWorker.register(swUrl());
    await post('sub', state.house);
  } catch { /* the reminder screen will show its real state */ }
}
async function morningSheet(msg = '') {
  const sub = await pushState().catch(() => null);
  notePush(!!sub);
  openSheet(`${closer}<h2 id="sheetTitle">Alerts</h2>
    <p class="blurb">Notifications from Simmer on this phone. Each phone turns them on for itself. What gets sent is the same for the whole kitchen.</p>
    ${msg ? `<p class="little">${esc(msg)}</p>` : ''}
    ${!canPush() ? `<p class="little">This only works when Simmer is opened from its home screen icon (iPhone needs iOS 16.4 or newer). Add it to the home screen, open it from there, and come back to this screen.</p>`
      : sub ? `<p class="little"><b>On for this phone.</b></p>
        <button class="btn wide" data-push-test>Send a test now</button><button class="btn line wide" data-push-off>Turn off on this phone</button>`
      : `<button class="btn wide" data-push-on>Turn on for this phone</button>`}
    <h3>What to send</h3>
    <ul class="switches">${ALERTS.map(([k, name, what]) => `<li><span>${name}<small>${what}</small></span>
      <button class="flip" data-alert="${k}" aria-pressed="${alertOn(k)}" aria-label="${name}: ${alertOn(k) ? 'on' : 'off'}">${alertOn(k) ? 'on' : 'off'}</button></li>`).join('')}</ul>
    <label class="time">Send the morning plan at <input type="time" id="briefTime" value="${esc(state.brief || '07:00')}"></label>`);
}
async function pushOn() {
  try {
    if (await Notification.requestPermission() !== 'granted') return morningSheet('Notifications are blocked for Simmer. Allow them in the phone\'s Settings, then try again.');
    const reg = await navigator.serviceWorker.register(swUrl());
    await navigator.serviceWorker.ready;
    const { key } = await (await fetch(API + '/push/key')).json();
    const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    const res = await fetch(`${API}/push/sub/${state.house}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || '');
    notePush(true); save(); render();
    morningSheet('Turned on. Send a test to see it arrive.');
    warm();
  } catch (e) {
    try { await (await pushState())?.unsubscribe(); } catch { /* nothing to undo */ }
    morningSheet(e.message || 'It could not be turned on. Try again.');
  }
}
async function pushOff() {
  try {
    const sub = await pushState();
    if (sub) {
      await fetch(`${API}/push/unsub/${state.house}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
      await sub.unsubscribe();
    }
  } catch { /* already off */ }
  notePush(false); render();
  morningSheet('Turned off on this phone.');
}
async function pushTest() {
  save(); clearTimeout(pushTimer); await push();
  const res = await fetch(`${API}/push/test/${state.house}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(r => r.json()).catch(() => ({}));
  const detail = Array.isArray(res.detail) ? res.detail : [];
  const ok = (res.sent || []).some(c => c >= 200 && c < 300);
  morningSheet(ok ? 'Test sent. It should arrive within a few seconds. If it does not, check that notifications are allowed for Simmer in the phone\'s Settings and that a Focus is not holding it back.'
    : detail.length ? `The phone's notification service turned it down (${detail.map(x => `${x.status}${x.reason ? ' ' + x.reason : ''}`).join('; ').slice(0, 160)}). Turn alerts off and on again on this phone, then retry.`
    : (res.error || 'The test could not be sent. Turn it off and on again, then retry.'));
}

function shrink(file, max = 1400) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.72).split(',')[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That photo could not be opened.')); };
    img.src = url;
  });
}

async function readPhotos(files) {
  const what = snapKind === 'receipt' ? 'receipt' : 'photos';
  busy = true;
  openSheet(`<h2 id="sheetTitle">Reading the ${what}</h2><p class="blurb">This takes a few seconds.</p><div class="working" aria-hidden="true"></div>`);
  try {
    if (!state.base) await push(); // the server only reads photos for a kitchen it has seen
    const images = await Promise.all([...files].slice(0, 4).map(f => shrink(f)));
    const res = await fetch(API + '/read', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ house: state.house, kind: snapKind, images, catalog: stocked().map(id => ({ id, name: CATALOG[id][0] })) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'The photo reader did not answer. Try again in a minute.');
    busy = false;
    reviewSheet(data);
    if (files.length > 4) toast('Only the first 4 photos were read');
  } catch (e) {
    busy = false;
    openSheet(`${closer}<h2 id="sheetTitle">The ${what} could not be read</h2>
      <p class="blurb">${esc(e.message && !/fetch/i.test(e.message) ? e.message : 'Check the connection and try again.')}</p>
      <p class="blurb">You can still tick things off by hand in Kitchen.</p>`);
  }
}

let pending = null;
function reviewSheet(data) {
  const items = (data.items || []).filter(it => it && (CATALOG[it.id] || it.name));
  pending = { items, store: data.store };
  if (!items.length) {
    return openSheet(`${closer}<h2 id="sheetTitle">Nothing recognised</h2>
      <p class="blurb">Try again with more light, and the shelves or the receipt filling the frame.</p>`);
  }
  const storeName = { w: 'Walmart', i: 'Ingles' }[data.store];
  openSheet(`${closer}
  <h2 id="sheetTitle">Found ${items.length} ${items.length === 1 ? 'thing' : 'things'}</h2>
  <p class="blurb">Untick anything that is wrong.${storeName ? ` Prices from this ${storeName} receipt replace the estimates.` : ''}</p>
  <ul class="found">${items.map((it, n) => `<li><label><input type="checkbox" checked data-n="${n}">
    <span>${esc(CATALOG[it.id] ? CATALOG[it.id][0] : it.name)}</span>
    ${it.price ? `<em>${money(Number(it.price))}</em>` : ''}</label></li>`).join('')}</ul>
  <button class="btn wide" data-keep>Add to the kitchen</button>`);
}

function keepFound() {
  let n = 0;
  document.querySelectorAll('.found input:checked').forEach(box => {
    const it = pending.items[+box.dataset.n];
    if (CATALOG[it.id]) {
      state.have[it.id] = true;
      const p = Number(it.price);
      if (pending.store && p > 0 && p < 200) state.prices[it.id] = { ...state.prices[it.id], [pending.store]: p, [pending.store + 't']: today() };
    } else {
      const name = String(it.name).trim().slice(0, 40);
      if (name && !state.extra.some(x => x.toLowerCase() === name.toLowerCase())) state.extra.push(name);
    }
    n++;
  });
  if (n) note(`added ${n} ${n === 1 ? 'thing' : 'things'} from a ${pending.store ? 'receipt' : 'photo'}`);
  save(); closeSheet(); render();
  toast(`Added ${n} to the kitchen`);
}

// ---------------------------------------------------------------- sending things

async function send(payload, copied) {
  try {
    if (navigator.share) return await navigator.share(payload);
    await navigator.clipboard.writeText(payload.url || payload.text);
    toast(copied);
  } catch (e) { if (e.name !== 'AbortError') toast('Could not share from this browser'); }
}
function listText() {
  const shop = shopping();
  const store = shop.w <= shop.i ? 'Walmart' : 'Ingles';
  return `Grocery list (${store} is cheaper, about ${money(Math.min(shop.w, shop.i))}):\n` +
    [...shop.items.map(it => `- ${cat(it.id).name}${it.packs > 1 ? ' x' + it.packs : ''} (${cat(it.id).buy})`), ...state.todo.map(t => `- ${t}`)].join('\n');
}

// ---------------------------------------------------------------- events

let toastTimer, undoWith = null;
function toast(msg, undo = null) {
  const t = $('#toast');
  undoWith = undo;
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-undo>Undo</button>' : ''}`;
  t.classList.add('on'); t.classList.toggle('high', !$('#sheet').hidden);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove('on'); undoWith = null; }, undo ? 6000 : 3200);
}
// A copy of the kitchen from just before a one-tap change, so it can be put back.
const snap = () => { const was = JSON.stringify(Object.fromEntries(SHARED.filter(k => k !== 'updatedAt').map(k => [k, state[k]]))); return () => { Object.assign(state, JSON.parse(was)); tidy(); save(); render(); toast('Put back'); }; };

document.addEventListener('click', e => {
  if (e.target.id === 'scrim') return closeSheet();
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('undo' in d) { const u = undoWith; undoWith = null; $('#toast').classList.remove('on'); return u && u(); }
  if ('close' in d) return closeSheet();
  if (d.tab) { tab = d.tab; render(); enter(); window.scrollTo(0, 0); return; }
  if (d.filter) { filter = d.filter; render(); enter(); return; }
  if (d.shelf) { shelfKind = d.shelf; render(); enter(); return; }
  if (d.who) { setWho(d.who); return render(); }
  if ('whoAsk' in d) {
    return openSheet(`${closer}<h2 id="sheetTitle">Whose phone is this?</h2>
      <p class="blurb">Simmer uses the name to say who changed what. It stays on this phone.</p>
      <form class="add" id="whoForm"><label for="whoName">Name</label>
        <div><input id="whoName" autocomplete="given-name" maxlength="20" value="${esc(who)}"><button class="btn small">Save</button></div></form>`);
  }
  if ('nextWeek' in d) { showNext = !showNext; return render(); }
  if (d.hint) { try { localStorage.setItem('simmer.hint.' + d.hint, '1'); } catch { /* shows again next time */ } return render(); }
  if (d.slide) return slide(d.slide);
  if (d.startBack) {
    // It went on earlier and nobody tapped: count it as started in time to be ready at dinner.
    const r = recipe(d.startBack), bag = packOf(r), midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    for (const [iid] of r.ings) if (!bag || bag.includes(iid)) state.have[iid] = true;
    delete state.packs[r.id];
    state.plan[today()] = r.id; state.cooking = { id: r.id, start: Math.max(midnight.getTime(), Math.min(Date.now(), dinnerAt() - cookMs(r))), ...(onHigh(r) ? { high: true } : {}) };
    note(`said the ${soft(r.name)} is in the ${vessel(r)}`);
    save(); render(); return toast('Timer set to be ready at dinner time');
  }
  if ('gotoRot' in d) { tab = 'recipes'; shelfKind = 'dinner'; filter = 'rotation'; render(); enter(); window.scrollTo(0, 0); return; }
  if ('gotoPacks' in d) { tab = 'recipes'; shelfKind = 'dinner'; filter = 'pack'; render(); window.scrollTo(0, 0); return; }
  if (d.span) { span = d.span === '14' ? 14 : 7; try { localStorage.setItem('simmer.span', String(span)); } catch { /* no storage */ } return render(); }
  if ('acts' in d) return openSheet(`${closer}<h2 id="sheetTitle">Lately</h2><ul class="lately">${[...state.acts].reverse().map(actRow).join('')}</ul>`);
  if (d.alert) {
    state.alerts[d.alert] = !alertOn(d.alert);
    save();
    const on = alertOn(d.alert);
    b.setAttribute('aria-pressed', on); b.textContent = on ? 'on' : 'off';
    return;
  }
  if (d.kid) {
    if (state.kid[d.rid] === d.kid) delete state.kid[d.rid]; else state.kid[d.rid] = d.kid;
    if (state.kid[d.rid]) note(`said ${KID} ${state.kid[d.rid] === 'yes' ? 'ate' : 'did not go for'} the ${soft(recipe(d.rid).name)}`, 'kid:' + d.rid);
    save();
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', state.kid[d.rid] === x.dataset.kid));
    return render();
  }
  if (d.froze) return frozeSheet(d.froze);
  if (d.frozeDone) {
    document.querySelectorAll('[data-used]:checked').forEach(box => { delete state.have[box.dataset.used]; });
    state.packs[d.frozeDone] = today();
    state.prep = state.prep.filter(x => x !== d.frozeDone);
    note(`froze a pack of ${soft(recipe(d.frozeDone).name)}`);
    save(); closeSheet(); render();
    return toast('On the Made and waiting list');
  }
  if (d.unpack) { const undo = snap(); delete state.packs[d.unpack]; save(); render(); return toast('Freezer pack used', undo); }
  if (d.shareRecipe) {
    const r = recipe(d.shareRecipe);
    return send({ text: `${r.name}\n${r.kind ? `${r.method}. Makes ${r.makes}.` : r.oven ? `Wonder Oven: ${ovenSet(r)}. Serves ${r.serves}.` : `Slow cooker, ${r.hours} hours on low. Serves ${r.serves}.`}\n\nWhat goes in:\n${r.ings.map(([iid, amt]) => `- ${CATALOG[iid][0]}: ${amt}`).join('\n')}\n\nHow:\n${r.steps.map((t, n) => `${n + 1}. ${t}`).join('\n')}${state.notes[r.id] ? `\n\nOur notes: ${state.notes[r.id]}` : ''}` }, 'Recipe copied');
  }
  if ('own' in d) return ownSheet('', d.own === 'oven' ? 'oven' : d.own === 'slow' ? 'slow' : tab === 'oven' ? 'oven' : 'slow');
  if (d.edit) return editSheet(d.edit);
  if (d.unings) { const li = b.closest('li'); li.hidden = true; return; }
  if (d.oshelf) { ovenKind = d.oshelf; render(); enter(); return; }
  if (d.ofilter) { ovenFilter = d.ofilter; render(); enter(); return; }
  if ('guide' in d) { showGuide = !showGuide; render(); if (showGuide) $('.guide')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
  if ('ownPhoto' in d) { ownMode = true; shotFor = ''; $('#photo').setAttribute('multiple', ''); $('#photo').value = ''; $('#photo').click(); return; }
  if (d.rot) {
    if (state.rot[d.rot]) delete state.rot[d.rot]; else state.rot[d.rot] = true;
    note(`${state.rot[d.rot] ? 'put' : 'took'} ${soft(recipe(d.rot).name)} ${state.rot[d.rot] ? 'on' : 'off'} rotation`, 'rot:' + d.rot);
    save();
    const on = !!state.rot[d.rot];
    b.querySelector('span').textContent = on ? 'On rotation' : 'Put on rotation';
    b.setAttribute('aria-pressed', on); b.classList.toggle('brass', on); b.classList.toggle('line', !on); if (on) pop([b]);
    render();
    return toast(on ? 'On rotation' : 'Taken off rotation');
  }
  if (d.rate) {
    const n = +d.rate;
    if (state.rate[d.rid] === n) delete state.rate[d.rid]; else state.rate[d.rid] = n;
    if (state.rate[d.rid]) note(`gave the ${soft(recipe(d.rid).name)} ${n} ${n === 1 ? 'star' : 'stars'}`, 'rate:' + d.rid);
    save();
    b.parentElement.querySelectorAll('button').forEach(x => { const on = +x.dataset.rate <= (state.rate[d.rid] || 0); x.setAttribute('aria-pressed', on); x.textContent = on ? '★' : '☆'; });
    pop([...b.parentElement.querySelectorAll('button[aria-pressed="true"]')]);
    return render();
  }
  if (d.spin) return spin(d.spin, d.from || '');
  if (d.ideas) return askIdeas(d.ideas, 'oven' in d);
  if (d.keepIdea) return keepIdea(d.keepIdea, 'rotToo' in d);
  if ('backIdeas' in d) return ideasSheet();
  if (d.drop) {
    if (b.dataset.sure) return dropMine(d.drop);
    b.dataset.sure = '1'; b.textContent = 'Tap again to remove it for good';
    return;
  }
  if (d.goto) { tab = 'recipes'; shelfKind = d.goto; render(); enter(); window.scrollTo(0, 0); return; }
  if (d.prep) {
    const on = state.prep.includes(d.prep);
    state.prep = on ? state.prep.filter(x => x !== d.prep) : [...state.prep, d.prep];
    if (!on) note(`added ${soft(recipe(d.prep).name)} to weekend prep`);
    save(); closeSheet(); render();
    return toast(on ? 'Taken off weekend prep' : 'Added to weekend prep');
  }
  if (d.made) {
    state.stash[d.made] = today();
    state.prep = state.prep.filter(x => x !== d.made);
    note(`made a batch of ${soft(recipe(d.made).name)}`);
    save(); closeSheet(); render();
    return toast('Marked as made today');
  }
  if (d.gone) { delete state.stash[d.gone]; save(); return render(); }
  if (d.open) return recipeSheet(d.open);
  if (d.side) return sideSheet(d.side);
  if (d.pickside) return pickSideSheet(d.pickside);
  if ('addside' in d) {
    if (!d.day) return toast('Pick a night for this dinner first');
    const undo = snap(), x = sideOf(d.addside), off = !x || state.sides[d.day] === x.id;
    if (off) delete state.sides[d.day]; else state.sides[d.day] = x.id;
    if (!off) note(`added ${soft(x.name)} to ${days().find(q => q.key === d.day)?.i === 0 ? 'tonight' : 'a night'}`, 'side:' + d.day);
    save(); render();
    if ('closeAfter' in d) closeSheet(); else b.closest('ul, .chips')?.querySelectorAll('[data-addside]').forEach(q => q.setAttribute('aria-pressed', q.dataset.day === d.day ? state.sides[d.day] === q.dataset.addside : q.getAttribute('aria-pressed')));
    return toast(off ? 'No side that night' : `${x.name} added. It is on the shopping list too.`, undo);
  }
  if (d.startside) {
    const x = sideOf(d.startside); state.sidecook = { id: x.id, start: Date.now() };
    for (const [iid] of x.ings) state.have[iid] = true;
    note(`put the ${soft(x.name)} in the oven`); save(); render(); return toast('Timer started. Simmer rings when it needs you.');
  }
  if ('sidedone' in d) {
    const undo = snap(), x = sideOf(state.sidecook?.id); if (x) for (const [iid] of x.ings) if (!cat(iid).staple) delete state.have[iid];
    state.sidecook = null; delete state.sides[today()]; save(); render(); return toast('Out of the oven', undo);
  }
  if (d.did) { markDid(d.did); return render(); }
  if (d.heat) {
    if (d.heat === 'high') state.hot[d.rid] = true; else delete state.hot[d.rid];
    save(); const top = $('#sheet').scrollTop; recipeSheet(d.rid); $('#sheet').scrollTop = top; return render();
  }
  if (d.size) {
    const n = +d.size; if (n === 1) delete state.sizes[d.rid]; else state.sizes[d.rid] = n;
    save(); const top = $('#sheet').scrollTop; recipeSheet(d.rid); $('#sheet').scrollTop = top; return render();
  }
  if (d.leftn) { leftN = Math.max(0, Math.min(12, leftN + +d.leftn)); $('#leftN').textContent = leftN; return; }
  if (d.goneleft) { const undo = snap(); delete state.fridge[d.goneleft]; save(); render(); return toast('Gone from the fridge list', undo); }
  if (d.planleft) {
    const id = d.planleft, by = addDays(state.fridge[id]?.day || today(), 3), open = week().find(q => !state.plan[q.key] && q.key <= by && !(q.i === 0 && cookingNow()));
    if (!open) return toast('No open night before it has to be eaten. Change one to Leftovers.');
    const undo = snap(); state.plan[open.key] = '@leftovers'; state.left[open.key] = id; justPlanned(open.key); save(); render();
    return toast(`Leftovers planned for ${open.i === 0 ? 'tonight' : dayName(open)}`, undo);
  }
  if ('ateleft' in d) {
    const undo = snap(), id = state.left[today()], f = state.fridge[id];
    if (f) { f.n = Math.round((f.n - eats()) * 2) / 2; if (f.n < 1) delete state.fridge[id]; }
    delete state.plan[today()]; delete state.left[today()]; state.last = id ? { id, day: today() } : state.last;
    note('ate the leftovers'); save(); render(); return toast('Done', undo);
  }
  if ('eaters' in d) return openSheet(`${closer}<h2 id="sheetTitle">How much do you eat in a night?</h2>
    <p class="blurb">In servings, counting a toddler as half. Simmer uses it to say how much will be left and how many leftover nights to plan.</p>
    <div class="seg" role="group" aria-label="Servings a night">${[2, 2.5, 3, 3.5, 4, 5].map(n => `<button data-eat="${n}" aria-pressed="${eats() === n}">${n}</button>`).join('')}</div>`);
  if (d.eat) { state.people = +d.eat; save(); closeSheet(); render(); return toast(`Counting ${d.eat} servings a night`); }
  if (d.pick) return pickSheet(d.pick);
  if (d.plan) {
    const was = state.plan[d.plan];
    if (d.id === '@leftovers' && was === '@leftovers') return leftSheet(d.plan);
    const undoPlan = snap();
    if (!d.id || was === d.id) delete state.plan[d.plan]; else state.plan[d.plan] = d.id;
    if (d.plan === today() && state.cooking && state.cooking.id !== state.plan[d.plan]) state.cooking = null;
    const day = days().find(x => x.key === d.plan), on = day ? (day.i === 0 ? 'tonight' : day.i === 1 ? 'tomorrow' : dayName(day)) : 'a night';
    note(state.plan[d.plan] ? `planned ${SPECIAL[d.id] ? SPECIAL[d.id].toLowerCase() : recipe(d.id).name} for ${on}` : `cleared dinner for ${on}`, 'plan:' + d.plan);
    if (d.id === '@leftovers' && state.plan[d.plan] === '@leftovers') { save(); return leftSheet(d.plan); }
    delete state.left[d.plan]; if (was !== state.plan[d.plan]) delete state.sides[d.plan];
    if (state.plan[d.plan]) justPlanned(d.plan);
    save();
    if (b.classList.contains('chip')) {
      b.setAttribute('aria-pressed', state.plan[d.plan] === d.id); render();
      const old = SPECIAL[was] || recipe(was)?.name;
      if (day && state.plan[d.plan] && old && was !== d.id) toast(`${dayName(day)}: replaced ${soft(old)}`, undoPlan);
      return;
    }
    closeSheet(); render();
    return toast(state.plan[d.plan] ? `${SPECIAL[d.id] || recipe(d.id).name} is planned` : 'Night left open');
  }
  if (d.leftrow) return leftSheet(d.leftrow);
  if (d.left) {
    if (d.id) state.left[d.left] = d.id; else delete state.left[d.left];
    save(); closeSheet(); render();
    return toast(d.id ? `Leftovers from the ${soft(recipe(d.id).name)}` : 'Leftovers planned');
  }
  if (d.tonight) { justPlanned(today()); state.plan[today()] = d.tonight; delete state.sides[today()]; note(`planned ${recipe(d.tonight).name} for tonight`, 'plan:' + today()); save(); render(); return toast('Planned for tonight'); }
  if (d.start) {
    const r = recipe(d.start), bag = packOf(r); // with a freezer pack, only what stayed out of the bag came from the kitchen
    const undo = snap();
    for (const [iid] of r.ings) if (!bag || bag.includes(iid)) state.have[iid] = true;
    delete state.packs[d.start];
    state.plan[today()] = d.start; state.cooking = { id: d.start, start: Date.now(), ...(d.high ? { high: true } : {}) };
    note(`put the ${soft(r.name)} in the ${vessel(r)}`);
    save(); render(); return toast(r.oven ? 'Timer started. Simmer rings when it needs you.' : 'Timer started', undo);
  }
  if (d.served) return servedSheet(d.served);
  if (d.clear) {
    document.querySelectorAll('[data-used]:checked').forEach(box => { delete state.have[box.dataset.used]; });
    note(`served the ${soft(recipe(d.clear).name)}`);
    const potDay = state.cooking && Number.isFinite(state.cooking.start) ? dayKey(new Date(state.cooking.start)) : today();
    if (leftN > 0) state.fridge[d.clear] = { day: today(), n: leftN }; else delete state.fridge[d.clear];
    delete state.hot[d.clear]; delete state.sides[potDay]; state.sidecook = null;
    state.last = { id: d.clear, day: potDay };
    state.log = [...state.log, { id: d.clear, day: potDay }].slice(-300);
    state.cooking = null; if (state.plan[potDay] === d.clear) delete state.plan[potDay];
    save(); closeSheet(); render(); return;
  }
  if (d.have) {
    if (state.have[d.have]) delete state.have[d.have]; else state.have[d.have] = true;
    note('updated # in the kitchen', 'have');
    save(); b.setAttribute('aria-pressed', !!state.have[d.have]); if (state.have[d.have]) pop([b]);
    const h = b.closest('section')?.querySelector('h2 small'); if (h) h.textContent = `${b.closest('ul').querySelectorAll('[aria-pressed="true"]').length} of ${b.closest('ul').querySelectorAll('button').length}`;
    const n = shopping().items.length; $('#listCount').hidden = !n; $('#listCount').textContent = n;
    return;
  }
  if (d.ing) {
    if (state.have[d.ing]) delete state.have[d.ing]; else state.have[d.ing] = true;
    delete state.low[d.ing];
    note('updated # in the kitchen', 'have');
    save();
    const top = $('#sheet').scrollTop;
    recipeSheet(d.rid); $('#sheet').scrollTop = top;
    $(`#sheet [data-ing="${d.ing}"]`)?.focus({ preventScroll: true });
    return render();
  }
  if (d.extra) { const undo = snap(); const [gone] = state.extra.splice(+d.extra, 1); save(); render(); return toast(`${gone} removed`, undo); }
  if (d.bought || d.todo) {
    const undo = snap(), row = b.closest('tr, li');
    if (d.bought) { state.have[d.bought] = true; delete state.low[d.bought]; } else state.todo.splice(+d.todo, 1);
    note('ticked # off the shopping list', 'bought'); save();
    b.classList.add('done'); row?.classList.add('gone');
    setTimeout(render, calm() ? 0 : 420);
    return toast('Bought', undo);
  }
  if (d.staple) {
    const id = d.staple;
    if (state.low[id]) { delete state.low[id]; delete state.have[id]; }      // low -> out
    else if (state.have[id]) state.low[id] = true;                            // have -> running low
    else state.have[id] = true;                                               // out -> have
    note('updated # in the kitchen', 'have');
    save(); return render();
  }
  if ('autoplan' in d) return d.autoplan === 'next' ? autoplan(7, 14) : autoplan();
  if (d.shot) { ownMode = false; shotFor = d.shot; $('#photo').removeAttribute('multiple'); $('#photo').value = ''; $('#photo').click(); return; }
  if (d.unshot) {
    delete state.photos[d.unshot]; save();
    fetch(`${API}/photo/${state.house}/${d.unshot}`, { method: 'DELETE' }).catch(() => {});
    recipeSheet(d.unshot); return render();
  }
  if ('morning' in d) return morningSheet();
  if ('pushOn' in d) return pushOn();
  if ('pushOff' in d) return pushOff();
  if ('pushTest' in d) return pushTest();
  if ('relink' in d) {
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to cut off the old link'; return; }
    const old = state.house;
    movedFrom = old; state.house = newCode(); state.base = 0; state.photos = {};
    save(); clearTimeout(pushTimer); closeSheet(); render();
    push().then(ok => { if (ok) fetch(`${API}/house/${old}`, { method: 'DELETE' }).catch(() => {}); resub(old); });
    return toast('New link made. Send it to the phones you want.');
  }
  if (d.snap) {
    ownMode = false; shotFor = ''; $('#photo').setAttribute('multiple', '');
    snapKind = d.snap;
    if (!API) return openSheet(`${closer}<h2 id="sheetTitle">Photos are not switched on yet</h2><p class="blurb">Until then, tick things off by hand in Kitchen.</p>`);
    $('#photo').value = ''; $('#photo').click();
    return;
  }
  if ('keep' in d) return keepFound();
  if ('shareList' in d) return send({ text: listText() }, 'List copied');
  if ('shareApp' in d) {
    return openSheet(`${closer}<h2 id="sheetTitle">Add another phone</h2>
      <p class="blurb">Send this link to the other phone and open it there. Both phones then show the same dinners, kitchen and shopping list.</p>
      <p class="blurb">Anyone with the link can see and change this kitchen, so only send it to family.</p>
      <button class="btn wide" data-send-link>Send the link</button>
      <h3>Joining from another phone?</h3>
      <p class="blurb">On an iPhone, a link opened in Safari does not reach the home screen app. Copy the link, open Simmer from its icon, and paste it here.</p>
      <form class="add" id="joinForm"><label for="joinCode">Paste the link you were sent</label>
        <div><input id="joinCode" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="btn small">Join</button></div></form>
      <h3>Shared it with the wrong person?</h3>
      <p class="blurb">Make a new link. The old one stops working for every other phone, so you will need to send the new one again. Your own dish photos are not carried over.</p>
      <button class="link drop" data-relink>Make a new link</button>`);
  }
  if ('sendLink' in d) return send({ title: 'Simmer', url: `${location.origin}${location.pathname}#house=${state.house}` }, 'Link copied');
  if ('dinner' in d) {
    return openSheet(`${closer}<h2 id="sheetTitle">What time is dinner?</h2>
      <p class="blurb">Simmer works back from this to tell you when the pot needs to go on.</p>
      <label class="time">Dinner time <input type="time" id="dinnerTime" value="${esc(state.dinner)}"></label>
      <button class="btn wide" data-set-dinner>Save</button>`);
  }
  if ('setBrief' in d) {
    const v = $('#briefTime').value;
    if (/^\d\d:\d\d$/.test(v)) { state.brief = v; save(); }
    closeSheet(); render(); return toast('Reminder time saved');
  }
  if ('setDinner' in d) {
    const v = $('#dinnerTime').value;
    if (/^\d\d:\d\d$/.test(v)) { state.dinner = v; note(`set dinner time to ${clock(dinnerAt())}`, 'dinner'); save(); }
    closeSheet(); render(); return toast('Dinner time saved');
  }
});

$('#photo').addEventListener('change', async e => {
  if (!e.target.files.length) return;
  if (shotFor) return saveShot(shotFor, e.target.files[0]);
  if (ownMode) {
    ownMode = false;
    try { return readOwn({ images: await Promise.all([...e.target.files].slice(0, 3).map(f => shrink(f, 1600))) }); }
    catch { return ownSheet('That photo could not be opened. Try again, or paste the recipe in.'); }
  }
  readPhotos(e.target.files);
});
function setWho(name) {
  who = String(name).replace(/[<>]/g, '').trim().slice(0, 20);
  try { localStorage.setItem('simmer.who', who); } catch { /* still works for this visit */ }
}

document.addEventListener('submit', e => {
  if (e.target.id === 'whoForm') {
    e.preventDefault();
    setWho($('#whoName').value);
    closeSheet(); render();
    return toast(who ? `This phone is ${who}'s` : 'Name cleared');
  }
  if (e.target.id === 'noteForm') {
    e.preventDefault();
    const id = e.target.dataset.rid, t = $('#noteText').value.trim().slice(0, 300);
    if (t) state.notes[id] = t; else delete state.notes[id];
    if (t) note(`left a note on the ${soft(recipe(id).name)}`, 'note:' + id);
    save();
    return toast(t ? 'Note saved' : 'Note cleared');
  }
  if (e.target.id === 'linkForm') {
    e.preventDefault();
    const url = $('#ownLink').value.trim();
    if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) return toast('Paste the whole link, starting with https://');
    return readOwn({ url });
  }
  if (e.target.id === 'editForm') { e.preventDefault(); return saveEdit(e.target); }
  if (e.target.id === 'ownForm') {
    e.preventDefault();
    const text = $('#ownText').value.trim();
    if (/^https?:\/\/\S+$/i.test(text)) return readOwn({ url: text });
    if (text.length < 20) return toast('Add what goes in and how long it cooks');
    return readOwn({ text });
  }
  if (e.target.id === 'joinForm') {
    e.preventDefault();
    const m = $('#joinCode').value.trim().toLowerCase().match(/(?:house=)?([a-z0-9]{16,32})\s*$/);
    if (!m) return toast('That does not look like a Simmer link');
    if (m[1] === state.house) { closeSheet(); return toast('This phone is already in that kitchen'); }
    const old = state.house;
    state.house = m[1]; state.updatedAt = 0; state.base = 0; keep(); closeSheet();
    firstPull = pull().finally(() => { firstPull = null; resub(old); });
    return toast('Joining that kitchen');
  }
  if (e.target.id === 'addTodo') {
    e.preventDefault();
    const t = $('#todo').value.trim();
    if (t && !state.todo.some(x => x.toLowerCase() === t.toLowerCase())) { state.todo.push(t); note(`added ${t} to the shopping list`); }
    save(); render(); $('#todo')?.focus();
    return;
  }
  if (e.target.id !== 'addExtra') return;
  e.preventDefault();
  const name = $('#extra').value.trim();
  if (!name) return;
  if (!state.extra.some(x => x.toLowerCase() === name.toLowerCase())) state.extra.push(name);
  save(); render(); $('#extra').focus();
});

// A ripple where a finger lands on a button, chip, pill or card.
document.addEventListener('pointerdown', e => {
  if (calm()) return;
  const t = e.target.closest('.btn, .chip, .seg button');
  if (!t) return;
  const r = t.getBoundingClientRect(), dot = document.createElement('span');
  dot.className = 'ripple'; dot.style.setProperty('--x', `${e.clientX - r.left}px`); dot.style.setProperty('--y', `${e.clientY - r.top}px`);
  if (getComputedStyle(t).position === 'static') t.classList.add('rp');
  t.appendChild(dot); setTimeout(() => dot.remove(), 650);
}, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) return;
  try {
    const v = (await (await fetch('version.txt', { cache: 'no-store' })).text()).trim();
    if (v && V && '?v=' + encodeURIComponent(v) !== V && $('#sheet').hidden && document.activeElement?.id !== 'extra') return location.reload();
  } catch { /* offline: carry on with this copy */ }
  tidy(); pull();
  if ($('#sheet').hidden) render(); else if ($('#sheet .steps')) stayAwake(true);
});
window.addEventListener('online', () => pull()); // back in signal: send what was changed and fetch what the other phone did
setInterval(() => { if (tab === 'home' && $('#sheet').hidden && !document.hidden && !document.querySelector('.filming')) render(); }, 60000);

keep();
render(); enter();
firstPull = pull().finally(() => { firstPull = null; });
// Ask the server whether the recipe writer is on; remember the answer so a dropped connection does not hide the button.
try { canWrite = localStorage.getItem('simmer.writer') === '1'; } catch { /* no storage */ }
async function checkWriter(tries = 3) {
  if (!API) return;
  try {
    const j = await (await fetch(API + '/health')).json();
    const was = canWrite;
    canWrite = j.writer === 'claude';
    try { localStorage.setItem('simmer.writer', canWrite ? '1' : '0'); } catch { /* no storage */ }
    if (canWrite !== was && tab === 'recipes' && $('#sheet').hidden) render();
  } catch { if (tries > 1) setTimeout(() => checkWriter(tries - 1), 4000); }
}
checkWriter();
// The background helper keeps a copy of the app on the phone so it opens with no signal, and shows the alerts.
async function warm() {
  try {
    if (!('serviceWorker' in navigator)) return;
    await navigator.serviceWorker.register(swUrl());
    const reg = await navigator.serviceWorker.ready;
    reg.active?.postMessage({ warm: V });
  } catch { /* private browsing and some browsers have no helper; the app still works online */ }
}
warm().then(() => resub());

document.addEventListener('change', e => {
  if (e.target.id === 'briefTime' && /^\d\d:\d\d$/.test(e.target.value)) { state.brief = e.target.value; save(); stale = true; toast('Reminder time saved'); }
});
// Search box on the recipe shelves: hides cards that do not match, without redrawing.
document.addEventListener('input', e => {
  if (e.target.id !== 'find') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('#view .cards > li').forEach(li => { li.hidden = !!q && !li.querySelector('.name').textContent.toLowerCase().includes(q); });
});
