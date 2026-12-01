/* =========================================================
   Start a Business: the page. Saving, panels, lessons and the 3D town.
   The rules of the game are in world/engine/engine.js.
   ========================================================= */
const $ = s => document.querySelector(s);
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2600); };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Saving (this browser only) ---------- */
const KEY = 'start-a-business-v1', OLD_KEYS = ['runway-world-v1'];
let DB = {settings:{free:false, diff:'normal', custom:{cash:1, demand:1, cost:1, vol:0.1}, length:'default', formulas:true, seed:Math.floor(Math.random()*1e6)},
  progress:{}, game:null, pick:{biz:'cafe', level:1}, met:{}, read:{},
  idea:{name:'My business', unit:'customer', price:20, varCost:8, fixed:6000, start:20000, customers:400, capacity:1500, sens:'med', ramp:3}};
try {
  // Load this game's save; the first time, carry over a save from the game's old name (Runway Town).
  let v = JSON.parse(localStorage.getItem(KEY) || 'null');
  for (const k of OLD_KEYS) if (!v) v = JSON.parse(localStorage.getItem(k) || 'null');
  if (v && typeof v === 'object') DB = Object.assign(DB, v, {settings:Object.assign(DB.settings, v.settings || {}), idea:Object.assign(DB.idea, v.idea || {}), met:v.met || {}, read:v.read || {}});
} catch(e) {}
if (!Array.isArray(DB.slots)) DB.slots = [null, null, null];   // Tycoon companies (see "Tycoon mode")
if (DB.cur === undefined) DB.cur = 'story';
if (typeof DB.cur === 'number') DB.slots[DB.cur] = DB.game; else DB.story = DB.game;
let live = null;          // the month playing as a time-lapse (see "The live month")
const save = () => { if (live) live.dirty = true;
  try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, DB, {slots:DB.slots.map((x, i) => i === DB.cur ? null : x), story:DB.cur === 'story' ? null : DB.story}))); } catch(e) {} };
const S = () => DB.settings;

let tab = 'income', panel = null, modalKind = null;
const prog = b => DB.progress[b] || 0;
function unlocked(b, n){ return S().free || n === 1 || prog(b) >= n - 1; }

/* ---------- The engine's moves, plus saving and redrawing ---------- */
function startGame(){
  useSlot('story');
  DB.game = newGame({biz:DB.pick.biz, level:DB.pick.level, settings:S(), idea:DB.idea});
  meetLevel(DB.game); save(); go('play');
}
function runMonth(){
  const g = DB.game, r = stepMonth(g);
  if (r.msg) toast(r.msg);
  if (!r.ok) return;
  if (g.status === 'won' && g.biz !== 'idea') DB.progress[g.biz] = Math.max(prog(g.biz), g.level);
  if (g.last) meetSubjects(g.last.why.map(w => w.s));
  save(); render();
}
function answerEvent(g, i){ chooseEvent(g, i); save(); render(); }
function pitch(g){ makeOffer(g); save(); render(); }
function answerOffer(g, which){ acceptOffer(g, which); save(); render(); }

/* ---------- Statements and chart (HTML for the report) ---------- */
function ledger(rows){ return `<table class="ledger">${rows.map(([l, v, k]) => k === 'head' ? `<tr class="head"><td colspan="2">${esc(l)}</td></tr>` : `<tr class="${k}"><td>${esc(l)}</td><td class="v ${v < 0 && k !== 'cost' ? 'neg' : ''}">${money(v)}</td></tr>`).join('')}</table>`; }
function statementTabs(g){
  const o = g.last, cf = o.cf, bs = g.bs;
  const cfRows = [['Operating activities', 0, 'head'], ['Net profit', cf.ni, 'rev'], ['Add back depreciation (not cash)', cf.dep, 'cost'], ['Change in money clients owe you', -cf.dAR, 'cost'], ['Change in stock', -cf.dInv, 'cost'], ['Change in money you owe suppliers', cf.dAP, 'cost'], ['Change in prepaid subscriptions', cf.dDef, 'cost'], ['Cash from operations', cf.cfo, 'sub'],
    ['Investing activities', 0, 'head'], ['Equipment and expansion', -cf.capex, 'cost'],
    ['Financing activities', 0, 'head'], ['Loan received', cf.loanIn, 'cost'], ['Loan repaid', -cf.principal, 'cost'], ['Investor money', cf.equityIn, 'cost'],
    ['Change in cash', cf.close - cf.open, 'sub'], ['Cash at end of month', cf.close, 'total']].filter(r => r[2] === 'head' || r[2] === 'sub' || r[2] === 'total' || r[0] === 'Net profit' || Math.abs(r[1]) > 0.5);
  const A = bs.cash + bs.ar + bs.inv + bs.equip, Li = bs.ap + bs.def + bs.loan, Eq = bs.capital + bs.retained;
  const bsRows = [['What the business owns', 0, 'head'], ['Cash', bs.cash, 'cost'], ['Money clients owe you', bs.ar, 'cost'], ['Stock', bs.inv, 'cost'], ['Equipment (after wear)', bs.equip, 'cost'], ['Total assets', A, 'sub'],
    ['What the business owes', 0, 'head'], ['Owed to suppliers', bs.ap, 'cost'], ['Prepaid subscriptions (service owed)', bs.def, 'cost'], ['Bank loan', bs.loan, 'cost'], ['Total liabilities', Li, 'sub'],
    ['Owners’ equity', 0, 'head'], ['Money put in by owners and investors', bs.capital, 'cost'], ['Profits kept in the business', bs.retained, 'cost'], ['Total equity', Eq, 'sub'], ['Liabilities + equity', Li + Eq, 'total']]
    .filter(r => r[2] !== 'cost' || Math.abs(r[1]) > 0.5 || r[0] === 'Cash');
  const T = {income:['Income statement', o.rows], cash:['Cash flow', cfRows], balance:['Balance sheet', bsRows]};
  return `<div class="tabs" role="tablist">${Object.entries(T).map(([k, [n]]) => `<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${n}</button>`).join('')}</div>
    <h3 style="margin:6px 0 4px">Month ${g.month} · ${T[tab][0]}</h3>${ledger(T[tab][1])}${tab === 'balance' ? `<p class="small muted" style="margin-top:6px">Assets always equal liabilities plus equity: ${money(A)} = ${money(Li + Eq)}.</p>` : ''}`;
}



const CHECK_URL = /github\.io$/.test(location.hostname) ? 'model-check.html' : 'https://claude.ai/artifact/7SbgsLtiTZPxiqPTBjU82j';
const bizName = () => { const g = DB.game; return !g ? 'Your business' : isTy(g) ? g.name : g.biz === 'idea' ? g.idea.name : BIZ[g.biz].name; };
const RIVAL_NAME = {cafe:'Bean Counter Café', saas:'Rival Software Ltd', shop:'Discount Bags', agency:'Freelancers Hub', idea:'The competition'};

/* ---------- Glue the shared engine calls ---------- */
function go(name){
  if (name === 'play'){ hideModal(); rebuildBusiness(); render(); openPanel('desk'); }
  else if (name === 'setup') showSetup();
  else render();
}
function render(){
  updateHud(); syncWorld();
  const g = DB.game;
  if (isTy(g) && g.status === 'rescue'){ closePanel(); showRescue(); return; }
  if (g && g.status !== 'playing'){ closePanel(); showResult(); return; }
  if (panel) renderPanel();
  if (isTy(g) && (!modalKind || ['mile', 'year', 'event'].includes(modalKind))){
    if (g.msNew.length){ if (modalKind !== 'mile'){ modalKind = null; showMilestone(); } return; }
    if (g.yr && g.yrSeen !== g.yr.year){ if (modalKind !== 'year'){ modalKind = null; showYear(); } return; }
  }
  if (g && g.event) showEvent(); else if (modalKind === 'event') hideModal();
}

/* ---------- HUD ---------- */
let prevCash = null;
const kfmt = v => kfmt0(v).replace(/\.0(?=[kM])/, '');
const kfmt0 = v => { const a = Math.abs(v), sgn = v < 0 ? '−' : ''; return a >= 1e6 ? sgn + '$' + (a/1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1000 ? sgn + '$' + (a/1000).toFixed(a >= 1e5 ? 0 : 1) + 'k' : money(v); };
function updateHud(){
  const g = DB.game, top = $('#dTop'), mon = $('#dMoney'), badge = $('#badgeReport');
  if (!g || g.status !== 'playing'){ top.innerHTML = `<span class="line ol">Start a Business</span>`; mon.innerHTML = ''; badge.hidden = true; prevCash = null; updatePlan(); return; }
  const F = FEAT(g.level), k = goalKey(g), p = Math.max(0, Math.min(1, k.value/k.target)), yr = Math.floor(g.month/12) + 1, small = innerWidth < 640;
  const when = F.season || g.biz === 'idea' || isTy(g) ? (small ? `${MONTHS[g.month % 12].slice(0, 3)} · Y${yr}` : `${MONTHS[g.month % 12]}, Year ${yr}`) : `Month ${g.month + 1} of ${g.months}`;
  const num = v => k.count ? int(v) : kfmt(v);
  const goalTxt = k.ready ? k.label : isTy(g) ? (small ? `${num(k.value)} / ${num(k.target)}` : `Next: ${k.label} · ${num(k.value)} of ${num(k.target)}`)
    : small ? (k.count ? `${k.value}/${k.target}` : `${kfmt(k.value)} / ${kfmt(k.target)}`) : goalText(g, k);
  top.innerHTML = `<span class="line ol">${esc(small ? when : bizName() + ' · ' + when)}</span>
    <div class="d-goal${isTy(g) ? ' click' : ''}${k.ready ? ' ready' : ''}" title="${esc(k.label)}" ${isTy(g) ? 'role="button" tabindex="0" data-miles="1"' : ''}><span class="d-lvl shine ol">${['I','II','III','IV','V','R'][g.level - 1]}</span><div class="d-bar"><i style="width:${p*100}%"></i><span class="ol-sm">${esc(goalTxt)}</span></div></div>`;
  const cash = Math.round(g.bs.cash), ni = g.last ? g.last.ni : null;
  const runway = ni !== null && ni < 0 ? g.bs.cash/-ni : 99;
  mon.innerHTML = `<div class="d-cash${cash < 0 ? ' neg' : runway < 1 ? ' danger' : runway < 3 ? ' warn' : ''}" id="dCash" title="${runway < 3 ? 'Cash lasts about ' + Math.max(0, Math.floor(runway)) + ' month(s) at this rate' : ''}"><span class="d-coin shine ol">$</span><b class="ol">${cash.toLocaleString('en-US')}</b></div>
    ${ni === null ? '' : `<div class="d-last ${ni >= 0 ? 'up' : 'down'}"><i>${ni >= 0 ? '▲' : '▼'}</i><b class="ol-sm">${money(ni)} last month</b></div>`}`;
  if (prevCash !== null && cash !== prevCash){ const c = $('#dCash'), d = cash - prevCash, pop = document.createElement('span');
    pop.className = 'd-pop ol'; pop.style.color = d > 0 ? '#7CF0A8' : '#FF9A8C'; pop.textContent = (d > 0 ? '+' : '−') + kfmt(Math.abs(d)).replace('−', ''); c.appendChild(pop); c.classList.add('d-bump'); }
  prevCash = cash;
  badge.hidden = !(g.last && g.seenRep !== g.month);
  $('#bBank').classList.toggle('locked', !F.loan);
  updatePlan();
}

/* ---------- Sheets (side panels) ---------- */
const SHEETS = {
  desk:    {title:() => 'All decisions', kicker:g => bizName() + ' · ' + cap1(whenLabel(g)), needGame:true, ic:['clip', 'blu']},
  news:    {title:() => 'The Town Ledger', kicker:g => g && g.last ? cap1(whenLabel(g, g.month - 1)) : '', needGame:true, ic:['news', 'red']},
  bank:    {title:() => 'Bank', kicker:g => pct(BIZ[g.biz].loanRate, 0) + ' a year · 3 years', needGame:true, need:F => F.loan, lock:'The bank lends from Level IV.', ic:['bank', 'grn']},
  investor:{title:() => 'Investors’ tower', kicker:g => { const L = BIZ[g.biz].levels[g.level]; return L.kind === 'stake' && !isTy(g) ? 'Goal: your share worth ' + kfmt(L.t) : 'Funding'; }, needGame:true, need:F => F.equity, lock:'Investors meet you from Level V.', ic:['tower', 'pur']},
  miles:   {title:() => 'Milestones', kicker:g => g ? g.name : '', needGame:true, ic:['trophy', 'sun']},
  library: {title:() => 'Business School', kicker:'', ic:['book', 'sun']},
  places:  {title:() => 'Places', kicker:'', ic:['map', 'blu']},
  menu:    {title:() => 'Menu', kicker:'', ic:['menu', 'pur']},
};
function openPanel(id, keepLesson){
  if (id === 'library' && !keepLesson) lessonView = null;
  const S0 = SHEETS[id], g = DB.game;
  if (S0.needGame && (!g || g.status !== 'playing')){ toast('Start a business first'); showSetup(); return; }
  if (S0.need && !S0.need(FEAT(g.level))){ toast(S0.lock); return; }
  panel = id; $('#sheet').hidden = false; document.body.classList.add('panel-open'); renderPanel(); $('#sheetClose').focus();
}
function closePanel(){ panel = null; $('#sheet').hidden = true; document.body.classList.remove('panel-open'); if (!modalKind) canvas.focus(); }
function renderPanel(){
  const g = DB.game, S0 = SHEETS[panel];
  $('#sheetTitle').textContent = S0.title(); $('#sheetKicker').textContent = (typeof S0.kicker === 'function' ? S0.kicker(g) : S0.kicker) || '';
  const ic = panel === 'station' ? (STN[curStation] || STN.price) : (S0.ic || ['clip', 'blu']);
  $('#sheetIcon').innerHTML = svgIc(ic[0], 32); $('#sheet').style.setProperty('--c', HEX[ic[1]]);
  const body = $('#sheetBody'), view = panel + (panel === 'library' ? ':' + (lessonView || '') : ''), top = body.dataset.panel === view ? body.scrollTop : 0; body.dataset.panel = view; $('#sheet').dataset.panel = panel;
  if (panel === 'news' && g && g.last && g.seenRep !== g.month){ g.seenRep = g.month; save(); updateHud(); }
  body.innerHTML = ({desk:deskHtml, station:stationHtml, rival:rivalHtml, news:newsHtml, bank:bankHtml, investor:investorHtml, miles:milesHtml, library:libraryHtml, places:placesHtml, menu:menuHtml})[panel](g);
  body.scrollTop = top;
}
/* =========================================================
   The window kit (the approved "Overhaul" mockups): icons, tiles, chips,
   decision rows, and every panel and modal built from them.
   Text rule: labels 1-3 words, hints one short line, numbers do the talking.
   ========================================================= */
const IC = {
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.6" fill="#1F2430"/>',
  people:'<circle cx="9" cy="8" r="3.5"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6z"/>',
  box:'<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9" fill="none"/>',
  mega:'<path d="M3 10v4h4l7 5V5L7 10z"/><path d="M17 9a4 4 0 0 1 0 6" fill="none"/>',
  bank:'<path d="M3 10l9-6 9 6z"/><path d="M5 10h14v9H5z"/><path d="M8 12v5M12 12v5M16 12v5" fill="none"/>',
  tower:'<path d="M7 21V5l5-3 5 3v16z"/><path d="M10 8h4M10 12h4M10 16h4" fill="none"/>',
  book:'<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  map:'<path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2z"/>',
  news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2" fill="none"/><path d="M7 9h7M7 13h7" fill="none"/>',
  clip:'<path d="M6 4h12v17H6z"/><path d="M9 3h6v3H9z"/><path d="M9 11h6M9 15h4" fill="none"/>',
  menu:'<path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke-width="2.6" stroke-linecap="round"/>',
  eye:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4" fill="none" stroke-width="2.4" stroke-linecap="round"/>',
  cup:'<path d="M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10h2a2.5 2.5 0 0 1 0 5h-2" fill="none"/><path d="M8 3v3M12 3v3" fill="none"/>',
  laptop:'<path d="M4 5h16v11H4z"/><path d="M2 19h20" fill="none" stroke-width="2"/><path d="M8 10l2 2-2 2M12 14h4" fill="none"/>',
  bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none"/>',
  pen:'<path d="M4 20l3-1L19 7l-2-2L5 17z"/><path d="M15 7l2 2" fill="none"/>',
  bulb:'<path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3z"/><path d="M9.5 20h5" fill="none" stroke-width="2"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  down:'<path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M14.5 9.2c-.6-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.4-2.6-1.2" fill="none"/>',
  wrench:'<path d="M14 4a5 5 0 0 0-4.6 7L4 16.4 7.6 20l5.4-5.4A5 5 0 0 0 20 10l-3 3-3-1-1-3 3-3a5 5 0 0 0-2-2z"/>',
  trophy:'<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" fill="none"/><path d="M10 13h4v3h-4z"/><path d="M8 16h8v3H8z"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none"/>',
  check:'<path d="M5 12l5 5 9-10" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  home:'<path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-5h4v5" fill="none"/>',
  storm:'<path d="M6 15a4 4 0 0 1 .5-8A6 6 0 0 1 18 8a3.5 3.5 0 0 1 0 7z"/><path d="M12 15l-2 4h3l-2 3" fill="none" stroke-width="2"/>',
  play:'<path d="M7 4l13 8-13 8z"/>',
  ff:'<path d="M4 5l8 7-8 7z"/><path d="M12 5l8 7-8 7z"/>',
  city:'<path d="M3 21V10l5-3v14M8 21V5l6-3v19M14 21V9l7 3v9z"/>',
  close:'<path d="M6 6l12 12M18 6L6 18" fill="none" stroke-width="3.2" stroke-linecap="round"/>',
  plus:'<path d="M12 5v14M5 12h14" fill="none" stroke-width="3.2" stroke-linecap="round"/>',
  flag:'<path d="M5 21V4l13 4-13 5"/>',
  cart:'<path d="M3 4h3l2 11h11l2-8H7"/><circle cx="10" cy="19" r="1.8"/><circle cx="17" cy="19" r="1.8"/>',
  star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2" fill="none"/><path d="M9 2h6" fill="none"/>',
};
const svgIc = (k, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#1F2430" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">${IC[k] || ''}</svg>`;
const icon = (k, c = 'blu', cls = '') => `<span class="ico ${c}${cls ? ' ' + cls : ''}">${svgIc(k)}</span>`;
const HEX = {sun:'#F0A80E', grn:'#20B25E', blu:'#2F6FE0', red:'#E5483A', pur:'#8645B0', ink:'#1F2430'};
const BIZ_IC = {cafe:['cup','sun'], saas:['laptop','blu'], shop:['bag','red'], agency:['pen','pur'], idea:['bulb','grn']};
const STN = {price:['tag','sun'], staff:['people','grn'], stock:['box','blu'], marketing:['mega','pur'], clients:['tag','sun']};
const EV_IC = {viral:['mega','pur'], rivalpromo:['eye','pur'], recession:['down','red'], supplier:['box','sun'], breakdown:['wrench','red'], rent:['home','sun'],
  inspection:['clip','blu'], grant:['coin','grn'], delivery:['bag','blu']};
const tile = (l, v, k = '', sub = '') => `<div class="tile${k ? ' t-' + k : ''}"><span>${esc(l)}</span><b>${esc(v)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
const chip = (t, k = '') => `<span class="chip${k ? ' t-' + k : ''}">${esc(t)}</span>`;
const note = (html, k = 'blu') => `<div class="note t-${k}">${html}</div>`;
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const whenLabel = (g, m = g.month) => FEAT(g.level).season || g.biz === 'idea' || isTy(g) ? MONTHS[((m % 12) + 12) % 12] : 'month ' + (m + 1);
const lessonBtn = (s, text) => SUBJ[s] ? `<button type="button" class="study" data-act="lesson" data-subj="${s}">${esc(text || 'Lesson: ' + SUBJ[s])}</button>` : '';
function fmtVal(x, v){ return x.fmt === 'money2' ? money2(v) : x.fmt === 'money' ? money(v) : int(v); }
function decStation(g, id){ const map = STATION_DECS[g.biz] || {}; for (const k in map) if (map[k].includes(id)) return k; return Object.keys(map)[0] || 'price'; }
function decRange(g, x){
  if (g.biz === 'idea' && x.id === 'price'){ const p = g.idea.price; return {min:Math.max(0.01, Math.round(p*0.3*100)/100), max:Math.round(p*3*100)/100, step:p < 20 ? 0.05 : 0.5}; }
  return {min:x.min, max:x.max, step:x.step};
}
function decRow(g, x, slider){
  const [ik, ic] = x.id === 'expand' ? ['up', 'grn'] : (STN[decStation(g, x.id)] || STN.price), v = g.dec[x.id];
  const head = `${icon(ik, ic)}<span class="txt"><b>${esc(x.label)}</b>${x.help ? `<small>${esc(x.help)}</small>` : ''}</span>`;
  if (x.kind === 'select'){
    const opt = l => { const m = /^(.*?)\s*\((.*)\)$/.exec(l); return m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(l); };
    const ctl = x.opts.length <= 3
      ? `<div class="seg" role="group" aria-label="${esc(x.label)}">${x.opts.map(([ov, ol]) => `<button type="button" data-seg="${x.id}" data-v="${esc(ov)}" aria-pressed="${String(v) === String(ov)}">${opt(ol)}</button>`).join('')}</div>`
      : `<select data-s="${x.id}" aria-label="${esc(x.label)}">${x.opts.map(([ov, ol]) => `<option value="${esc(ov)}" ${String(v) === String(ov) ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
    return `<div class="drow multi t-${ic}">${head}${ctl}</div>`;
  }
  if (x.kind === 'check') return `<label class="drow t-${ic}">${head}<input type="checkbox" class="tog" data-k="${x.id}" ${v ? 'checked' : ''}></label>`;
  const r = decRange(g, x), pre = /money/.test(x.fmt || '') ? '<i>$</i>' : '';
  const ctl = `<span class="stepper"><button type="button" class="step" data-step="${x.id}" data-dir="-1" aria-label="Less">−</button><span class="pill">${pre}<input type="number" data-n="${x.id}" min="${r.min}" max="${r.max}" step="${r.step}" value="${x.fmt === 'money2' ? (+v).toFixed(2) : v}" aria-label="${esc(x.label)}"></span><button type="button" class="step" data-step="${x.id}" data-dir="1" aria-label="More">+</button></span>`;
  if (!slider) return `<div class="drow t-${ic}">${head}${ctl}</div>`;
  const p = (v - r.min)/((r.max - r.min) || 1)*100;
  return `<div class="dslide t-${ic}"><div class="drow bare">${head}${ctl}</div>
    <input type="range" data-r="${x.id}" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}" style="--p:${p}%" aria-label="${esc(x.label)}">
    <div class="ends"><span>${esc(fmtVal(x, r.min))}</span><span>${esc(fmtVal(x, r.max))}</span></div></div>`;
}
function hintInner(g){ const B = BIZ[g.biz]; return (g.level > 1 && B.hint && g.formulas ? B.hint(g) : []).map(t => tile(t.l, t.v, t.k)).join(''); }
const runFoot = (g, second) => `<div class="foot"><button class="btn primary big" data-act="run" ${g.event || g.offer ? 'disabled' : ''}>Run ${esc(cap1(whenLabel(g)))}</button>${second || ''}</div>`;
function newsCards(g, list = g.news){ return list.length ? `<div class="news">${list.map(n => `<div><b>${esc(n.t)}</b><span>${esc(n.p)}</span></div>`).join('')}</div>` : ''; }
function rivalInfo(g){
  const st = g.st, d = g.dec, b = g.biz, theirs = b === 'agency' ? st.rivalR : st.rivalP;
  if (!theirs) return null;
  const mine = b === 'agency' ? d.rate : b === 'saas' ? (d.pp || d.price) : d.price;
  return {theirs, mine, f:b === 'cafe' ? money2 : money, unit:{saas:'/month', agency:'/hour'}[b] || '',
    label:{cafe:['Their price', 'Yours'], saas:['Their Pro plan', 'Your Pro plan'], shop:['Their bag', 'Your bag'], agency:['Freelancers', 'Your rate']}[b] || ['Their price', 'Yours']};
}
const lockCard = (t, sub) => `<div class="card side locked">${icon('lock', 'ink')}<span><b>${esc(t)}</b><small>${esc(sub)}</small></span></div>`;

/* ---------- Decisions: the short list at the desk, and one window per station ---------- */
function deskHtml(g){
  const F = FEAT(g.level), all = decList(g), decs = all.filter(x => x.id !== 'loan');
  decs.forEach(x => { if (g.dec[x.id] === undefined) g.dec[x.id] = x.def; });
  const ld = F.loan ? all.find(x => x.id === 'loan') : null, lv = g.dec.loan || 'none';
  const loan = ld ? `<button type="button" class="drow dash" data-act="go-bank">${icon('bank', 'ink')}<span class="txt"><b>Bank loan</b><small>${esc(lv === 'none' ? 'None this month' : (ld.opts.find(o => o[0] === lv) || ['', ''])[1])}</small></span><em>Bank ›</em></button>` : '';
  const last = g.last ? tile('Last month', money(g.last.ni), g.last.ni >= 0 ? 'grn' : 'red') : '';
  return `${newsCards(g)}<div class="rows">${decs.map(x => decRow(g, x, false)).join('')}${loan}</div>
    <div class="tiles"><div id="hint" class="contents">${hintInner(g)}</div>${last}</div>
    ${runFoot(g, `<button class="btn" data-act="go-news">Report</button>`)}`;
}
function stationHtml(g){
  const id = curStation, decs = stationDecs(g, id), r = rivalInfo(g);
  const rv = r && (id === 'price' || id === 'clients') && scouted(g)
    ? note(`${icon('eye', 'pur', 'sm')}<span>${esc(RIVAL_NAME[g.biz])} charges <b>${esc(r.f(r.theirs) + r.unit)}</b> (you looked in ${esc(whenLabel(g, g.scout))})</span>`, 'pur') : '';
  return `${decs.length ? `<div class="rows">${decs.map(x => decRow(g, x, true)).join('')}</div>` : `<p class="lede">${esc(STATION_NOTE[id] || 'Nothing to decide here yet.')}</p>`}
    ${decs.length ? `<div class="tiles"><div id="hint" class="contents">${hintInner(g)}</div></div>` : ''}${rv}
    ${runFoot(g, `<button class="btn" data-act="go-desk">All decisions</button>`)}`;
}
function rivalHtml(g){
  g.scout = g.month; save();
  const r = rivalInfo(g);
  if (!r) return `<p class="lede">No rival yet.</p><div class="foot"><button class="btn primary big" data-act="go-desk">My decisions</button></div>`;
  const gap = (r.mine - r.theirs)/r.theirs;
  const read = gap > 0.1 ? 'You’re dearer. Price-sensitive customers may switch.' : gap < -0.1 ? 'You’re cheaper. Expect them to cut back.' : 'Close prices: customers choose on quality.';
  return `<div class="tiles">${tile(r.label[0], r.f(r.theirs) + r.unit, 'pur')}${tile(r.label[1], r.f(r.mine) + r.unit, 'sun')}</div>
    ${note(esc(read))}<div class="foot"><button class="btn primary big" data-act="go-desk">My decisions</button></div>`;
}

/* ---------- The monthly report: Summary, Statements, Why it happened ---------- */
let rtab = 'sum';
function profitBars(g){
  const h = g.hist.slice(-6); if (!h.length) return '';
  const mx = Math.max(1, ...h.map(x => Math.abs(x.profit))), F = FEAT(g.level);
  const lab = x => F.season || g.biz === 'idea' ? MONTHS[(x.m - 1) % 12].slice(0, 3) : 'M' + x.m;
  return `<div class="card bars-card"><b>Profit, last ${h.length === 1 ? 'month' : h.length + ' months'}</b>
    <div class="bars" role="img" aria-label="${esc(h.map(x => lab(x) + ' ' + money(x.profit)).join(', '))}">${h.map(x => `<div class="bar"><i class="${x.profit >= 0 ? 'pos' : 'neg'}" style="height:${Math.max(2, Math.abs(x.profit)/mx*48)}%"></i></div>`).join('')}</div>
    <div class="bar-l">${h.map(x => `<span>${esc(lab(x))}</span>`).join('')}</div></div>`;
}
function newsHtml(g){
  const o = g.last, F = FEAT(g.level);
  if (!o) return `<p class="lede">No report yet.</p>${runFoot(g, '')}`;
  const tabs = `<div class="tabs big" role="tablist">${[['sum', 'Summary'], ['stm', 'Statements'], ['why', 'Why it happened']].map(([k, n]) => `<button role="tab" data-rtab="${k}" aria-selected="${rtab === k}">${n}</button>`).join('')}</div>`;
  const why = visibleWhy(g, o.why), foot = `<div class="foot"><button class="btn primary big" data-act="go-desk">Decisions</button><button class="btn" data-act="close">Close</button></div>`;
  let body;
  if (rtab === 'stm') body = `<div>${F.stmts ? statementTabs(g) : `<h3>Income statement</h3>${ledger(o.rows)}`}</div>
    <h3>Key numbers</h3><div class="tiles">${visibleMetrics(g, o.metrics).concat(F.equity ? equityMetrics(g) : []).map(([l, v]) => tile(l, v)).join('')}</div>`;
  else if (rtab === 'why') body = `<div class="why">${why.map(w => `<div class="card"><b>${esc(w.t)}</b><p>${esc(w.p)}</p>
    ${g.formulas && (w.f || w.b) ? `<details class="more"><summary>Show the maths</summary>${w.f ? `<div class="f">${esc(w.f)}</div>` : ''}${w.b ? `<p class="bm">${esc(w.b)}</p>` : ''}</details>` : ''}${lessonBtn(w.s)}</div>`).join('')}</div>`;
  else {
    const up = o.ni >= 0, m0 = visibleMetrics(g, o.metrics)[0], r = F.rival ? rivalInfo(g) : null;
    const rival = r ? (scouted(g) ? `<div class="card side">${icon('eye', 'pur', 'round')}<span><b>Rival: ${esc(r.f(r.theirs) + r.unit)}</b><small>You checked in ${esc(whenLabel(g, g.scout))}</small></span></div>` : lockCard('Rival prices', 'Walk over and look')) : '';
    const v = o.voices && o.voices.length ? (g.heard === g.month ? `<div class="card side voices">${o.voices.slice(0, 2).map(([w, q]) => `<q>${esc(q)}</q><small>${esc(w)}</small>`).join('')}</div>` : lockCard('What customers said', 'Ask a customer at your door')) : '';
    body = `<div class="headcard ${up ? 'up' : 'down'}">${icon(up ? 'up' : 'down', up ? 'grn' : 'red', 'round')}<span><b>${esc(bizName())} ${up ? 'made' : 'lost'} ${money(Math.abs(o.ni))} in ${esc(whenLabel(g, g.month - 1))}</b>${why[0] ? `<small>${esc(why[0].p)}</small>` : ''}</span></div>
      <div class="tiles four">${tile('Money in', money(o.rev), 'grn')}${tile('Money out', money(o.rev - o.ni), 'red')}${m0 ? tile(m0[0], m0[1], 'blu') : ''}${tile('Cash now', money(g.bs.cash), 'sun')}</div>
      <div class="sum-two">${profitBars(g)}<div class="side-col">${rival}${v}${newsCards(g, (o.news || []).concat(g.news))}</div></div>`;
  }
  return tabs + body + foot;
}

/* ---------- Bank and investors ---------- */
function bankHtml(g){
  const B = BIZ[g.biz], bs = g.bs, r = B.loanRate/12, lim = loanLimit(g), cur = g.dec.loan || 'none';
  const pay = P => P*r/(1 - Math.pow(1 + r, -36));
  const rescueNote = g.rescue ? note(`Rescue loan at ${pct(g.rate, 0)}: repay it before borrowing again.`, 'red') : '';
  const opt = (v, big, small, dis) => `<button type="button" class="opt" data-seg="loan" data-v="${v}" aria-pressed="${cur === v}" ${dis ? 'disabled' : ''}><b>${esc(big)}</b><span>${esc(small)}</span></button>`;
  const opts = [opt('none', 'No loan', 'This month', false)]
    .concat(B.loanSizes.map((a, i) => { const over = bs.loan + a > lim; return opt('b' + i, money(a), over ? 'Over your limit' : money(pay(bs.loan + a)) + '/month', over); }))
    .concat([opt('repay', 'Repay all', bs.loan > 0 ? money(bs.loan) : 'No loan', bs.loan <= 0 || bs.cash < bs.loan)]);
  return `${rescueNote}<div class="tiles">${tile('You owe', money(bs.loan))}${tile('Monthly repayment', bs.loan > 0 ? money(g.loanPay) : 'None')}${tile('Most you can borrow', money(lim), '', '≈ 4 months of sales')}</div>
    <h3>Borrow</h3><div class="opts">${opts.join('')}</div>
    <div class="notes">${note('Interest is a cost. Repaying isn’t, but it uses cash.')}${note('Real loans: 6–11% a year.', 'sun')}</div>
    <div class="foot"><span class="foot-note">Happens when you run ${esc(cap1(whenLabel(g)))}. ${lessonBtn('corpfin', 'Lesson')}</span><button class="btn primary big" data-act="close">Done</button></div>`;
}
const pie = (p, big) => `<span class="pie${big ? ' big' : ''}" role="img" aria-label="You own ${pct(p, 0)}" style="--p:${(p*100).toFixed(1)}%"></span>`;
const pctS = p => pct(p, Math.abs(p*100 - Math.round(p*100)) < 0.05 ? 0 : 1);
function investorHtml(g){
  const B = BIZ[g.biz], v = valuation(g), own = ownership(g), L = B.levels[g.level], stk = stake(g);
  const tiles = `<div class="tiles">${tile('Company value', money(v.equity), '', B.valMult ? `${B.valMult}× yearly profit + cash` : 'Revenue-based + cash')}
    <div class="tile pie-tile">${pie(own)}<span>You own</span><b>${pctS(own)}</b></div>
    ${tile('Your share is worth', money(stk), '', L.kind === 'stake' && !isTy(g) ? pct(Math.min(1, stk/L.t), 0) + ' of goal' : '')}</div>`;
  if (g.offer){
    const o = g.offer, card = (k, name) => { const t = o[k], post = t.pre + o.amt, keep = own*(t.pre/post);
      return `<button type="button" class="offer" data-act="of-${k}"><span class="offer-top">${pie(keep, 1)}<span><b>${esc(name)}</b><small>Value ${esc(kfmt(t.pre))}</small></span></span>
        <span class="chips">${chip('You keep ' + pctS(keep), 'sun')}${chip('They get ' + pctS(o.amt/post), 'pur')}${chip(`Paid first: ${kfmt(o.amt*t.mult)} (${t.mult}×)`, t.mult > 1 ? 'red' : 'grn')}</span></button>`; };
    return tiles + `<div class="offerbox"><div class="offer-head">${icon('coin', 'pur', 'round')}<span><b>An investor offers ${money(o.amt)}</b><small>Pick the terms</small></span></div>
      <div class="offers">${card('fair', 'Fair terms')}${card('rich', 'Higher value')}</div>
      <div class="foot"><span class="foot-note">No repayments, but they own a share. ${lessonBtn('fund', 'Lesson')}</span><button class="btn" data-act="of-none">No thanks</button></div></div>`;
  }
  const wait = 4 - (g.month - g.lastPitch);
  return tiles + `<div class="foot"><span class="foot-note">${wait > 0 ? `Pitch again in ${wait} month${wait > 1 ? 's' : ''}.` : 'You’ll get an offer to accept or turn down.'}</span><button class="btn primary big" data-act="pitch" ${wait > 0 ? 'disabled' : ''}>Pitch for investment</button></div>`;
}

/* ---------- Business School ---------- */
function lessonHtml(s){
  const L = LESSONS[s];
  return `<article class="lesson"><span class="kick">Lesson</span><h2>${esc(SUBJ[s])}</h2><p class="lede">${esc(L.idea)}</p>
    ${L.formula ? `<div class="f">${esc(L.formula)}</div>` : ''}
    <div class="lesson-two"><div><h3>Example</h3><p>${esc(L.example)}</p></div><div class="ingame"><h3>In the game</h3><p>${esc(L.tip)}</p></div></div></article>`;
}
function nextLesson(){ return Object.keys(SUBJ).find(s => lessonOpen(s) && !DB.read[s] && s !== lessonView) || null; }
function libraryHtml(g){
  const s = lessonView; if (s) markRead(s);
  const all = Object.keys(SUBJ), n = all.filter(lessonOpen).length, first = g ? (BIZ[g.biz].levels[g.level].subjects || []) : [], next = nextLesson();
  const tl = x => lessonOpen(x) ? `<button type="button" class="ls${s === x ? ' cur' : DB.read[x] ? '' : ' new'}" data-act="lesson" data-subj="${x}"><b>${esc(SUBJ[x])}</b><span>${s === x ? 'Reading' : DB.read[x] ? 'Read' : 'New'}</span></button>`
    : `<div class="ls locked"><b>${esc(SUBJ[x])}</b><span>Not met yet</span></div>`;
  const list = `<div class="school-list">${first.length ? `<h3>For this level</h3><div class="lessons">${first.map(tl).join('')}</div>` : ''}
    <h3>${first.length ? 'All other lessons' : 'All lessons'}</h3><div class="lessons">${all.filter(x => !first.includes(x)).map(tl).join('')}</div></div>`;
  const read = s ? lessonHtml(s) + `<div class="foot">${next ? `<button class="btn primary big" data-act="lesson" data-subj="${next}">Next new lesson</button>` : ''}<button class="btn" data-act="lessons">All lessons</button>${g && g.status === 'playing' ? `<button class="btn" data-act="go-news">Report</button>` : ''}</div>`
    : `<div class="lesson empty">${icon('book', 'sun', 'round')}<b>Pick a lesson</b><small>${S().free ? 'Free play opens every lesson.' : 'Lessons open as you play.'}</small></div>`;
  return `<div class="progress"><div class="pbar"><i style="width:${n/all.length*100}%"></i></div><b>${n} of ${all.length} lessons</b></div>
    <div class="school${s ? ' has-lesson' : ''}">${list}<div class="school-read">${read}</div></div>`;
}

/* ---------- Places and Menu ---------- */
function placesHtml(g){
  const F = g ? FEAT(g.level) : null, bi = g ? BIZ_IC[g.biz] : BIZ_IC.cafe;
  const P = [['desk', bizName(), 'Decisions', bi, true], ['news', 'Newspaper', 'Monthly report', ['news', 'red'], true],
    ['bank', 'Bank', F && F.loan ? 'Loans' : 'From Level IV', ['bank', 'grn'], F && F.loan], ['investor', 'Investors', F && F.equity ? 'Funding' : 'From Level V', ['tower', 'pur'], F && F.equity],
    ['library', 'Business School', 'Lessons', ['book', 'sun'], true], ['market', 'Supermarket', 'Shopping', ['cart', 'blu'], true], ['menu', 'Menu', 'Settings', ['menu', 'blu'], true]];
  return `<div class="placegrid">${P.map(([id, nm, d, [ik, ic], ok]) => `<button type="button" data-act="go-${id}" class="${ok ? '' : 'locked'}">${icon(ok ? ik : 'lock', ok ? ic : 'ink', 'big')}<b>${esc(nm)}</b><span>${esc(d)}</span></button>`).join('')}</div>
    <p class="small muted">Or walk there and press E.</p>`;
}
function menuHtml(g){
  const st = S(), playing = g && g.status === 'playing';
  return `<div class="row">${playing ? `<button class="btn primary" data-act="close">Continue</button>` : ''}<button class="btn ${playing ? '' : 'primary'}" data-act="new">Home</button>${isTy(g) ? `<button class="btn" data-act="miles">Milestones</button>` : ''}</div>
    <div class="field"><span class="lab">Difficulty (new games)</span><div class="seg" role="group" aria-label="Difficulty">${['easy', 'normal', 'hard'].map(k => `<button data-act="diff" data-diff="${k}" aria-pressed="${st.diff === k}">${DIFF[k].label}</button>`).join('')}</div></div>
    <div class="field"><label class="switch" for="m-free"><input type="checkbox" id="m-free" data-set="free" ${st.free ? 'checked' : ''}><span>Free play: every level open</span></label>
      <label class="switch" for="m-form"><input type="checkbox" id="m-form" data-set="formulas" ${st.formulas ? 'checked' : ''}><span>Hints and maths (new games)</span></label>
      <label class="switch" for="m-day"><input type="checkbox" id="m-day" data-set="nightOff" ${st.nightOff ? 'checked' : ''}><span>Always daytime</span></label></div>
    <div class="field"><span class="lab">Controls</span><div class="chips">${['WASD: walk', 'E: enter', 'Space: run month', 'Drag or Z/C: turn', 'X: reset view', 'Scroll: zoom', 'Esc: close'].map(c => chip(c)).join('')}</div></div>
    <div class="field"><span class="lab">3D models</span><p class="help">${esc(modelSummary())}</p><div class="row"><a class="btn" href="${esc(CHECK_URL)}" target="_blank" rel="noopener">Model check ↗</a></div></div>
    ${playing ? `<div class="row"><button class="btn danger" data-act="abandon">${isTy(g) ? 'Close this company' : 'Abandon game'}</button></div>` : ''}`;
}

/* ---------- Modals: start screen, news card, results ---------- */
const LV_SHORT = {1:'Basics', 2:'Costs', 3:'Customers', 4:'Finances', 5:'Growth', 6:'Real life'};
function showSetup(){
  const pk = DB.pick; if (!BIZ_ORDER.includes(pk.biz)) pk.biz = 'cafe'; if (!unlocked(pk.biz, pk.level)) pk.level = 1;
  const g = storyGame(), L = BIZ[pk.biz].levels[pk.level], won = prog(pk.biz);
  const pips = b => `<span class="pips" aria-label="${prog(b) ? 'Won up to ' + lvName(prog(b)) : 'Not started'}">${[1, 2, 3, 4, 5, 6].map(n => `<i class="${prog(b) >= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const biz = k => { const [ik, ic] = BIZ_IC[k]; return `<button type="button" class="bizc" data-biz="${k}" aria-pressed="${pk.biz === k}"><span class="bizc-top" style="--c:${HEX[ic]}">${svgIc(ik, 52)}</span><span class="bizc-b"><b>${esc(BIZ[k].name)}</b>${pips(k)}</span></button>`; };
  const node = n => { const ok = unlocked(pk.biz, n), done = won >= n, cur = pk.level === n;
    return `<button type="button" class="lvn${cur ? ' cur' : done ? ' done' : ok ? '' : ' lock'}" data-lvl="${n}" ${ok ? '' : 'disabled'} aria-pressed="${cur}" aria-label="${esc(lvName(n) + ', ' + LEVELS[n - 1].name)}">
      <span class="dot">${cur ? `<span class="ol">${ROMAN[n - 1]}</span>` : done ? svgIc('check', 30) : ok ? `<span class="ol">${ROMAN[n - 1]}</span>` : svgIc('lock', 26)}</span><span class="nm">${esc(n === 6 ? 'Real life' : ROMAN[n - 1] + ' · ' + LV_SHORT[n])}</span></button>`; };
  const fill = Math.min(5, won)/5*100;
  showModal('setup', `<h1>Start a <em>Business</em></h1>
    <div class="setup">
      <div class="setup-col"><h3>1. Choose a business</h3><div class="bizgrid">${BIZ_ORDER.map(biz).join('')}</div></div>
      <div class="setup-col"><h3>2. Choose a level</h3>
        <div class="lvpath" role="group" aria-label="Levels"><div class="track"><i style="width:${fill}%"></i></div>${[1, 2, 3, 4, 5, 6].map(node).join('')}</div>
        <div class="story"><b>${esc(L.title)}</b>${L.story ? `<p>${esc(L.story)}</p>` : ''}
          <div class="chips">${chip('Goal: ' + L.text, 'sun')}${chip(L.months + ' months', 'blu')}${chip(money(L.start) + ' to start', 'grn')}</div></div>
        <div class="foot"><button class="btn primary big" data-m="start">${svgIc('play', 26)}Start ${esc(L.title.replace(/^The /, 'the '))}</button>
          <button class="btn diffbtn" data-m="diff"><small>Difficulty</small>${esc(envFrom(S(), pk.level === 6).label)}</button>
          ${g && g.status === 'playing' ? `<button class="btn" data-m="cont">Continue</button>` : ''}<button class="btn" data-m="home">‹ Home</button></div>
      </div>
    </div>`);
}
function showEvent(){
  const g = DB.game, e = EV.find(x => x.id === g.event); if (!e || modalKind === 'event') return;
  const [ik, ic] = EV_IC[e.id] || ['news', 'pur'], cols = ['sun', 'grn', 'blu'];
  showModal('event', `<div class="mhead" style="--c:${HEX.pur}">${svgIc('news', 30)}<span class="ol">News · ${esc(cap1(whenLabel(g)))}</span></div>
    <div class="mbody"><div class="ev-top">${icon(ik, ic, 'huge')}<span><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p></span></div>
      <div class="choices">${e.choices.map((c, i) => { const sub = typeof c.sub === 'object' ? (c.sub[g.biz] || '') : (c.sub || '');
        const cm = /^(.*?)\s*\((\$[^)]*)\)$/.exec(c.l), name = cm ? cm[1] : c.l;
        return `<button type="button" class="choice" data-m="ev" data-i="${i}"><span class="ch-top"><span class="ico ${cols[i % 3]}"><b class="ol">${'ABC'[i]}</b></span><b>${esc(name)}</b></span>
          <span class="chips">${cm ? chip('−' + cm[2], 'red') : ''}${sub ? sub.split(/;\s*/).map(t => chip(t)).join('') : ''}</span>${SUBJ[c.s] ? `<small>Lesson: ${esc(SUBJ[c.s])}</small>` : ''}</button>`; }).join('')}</div>
      <div class="cashline">${icon('coin', 'sun', 'sm')}Cash: <b>${money(g.bs.cash)}</b></div></div>`);
}
function showResult(){
  const g = DB.game, B = BIZ[g.biz], won = g.status === 'won', F = FEAT(g.level), next = g.level + 1, L = B.levels[g.level];
  if (modalKind === 'result') return;
  const best = Math.max(...g.hist.map(h => h.profit)), review = Object.entries(g.flags).filter(([k]) => FLAGS[k]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const lesson = LESSON[g.biz === 'idea' ? 'idea' : (LESSON[g.biz + '-' + g.level] ? g.biz + '-' + g.level : g.level)];
  meetSubjects(review.map(([k]) => FLAGS[k].s)); save();
  const k = goalKey(g), canNext = won && g.biz !== 'idea' && next <= 6;
  const tiles = [won ? tile('Reached in', `Month ${g.month}`, '', `of ${g.months}`) : tile('Lasted', `${g.month} months`, '', `of ${g.months}`),
    tile(k.count ? 'Months in a row' : k.label.replace(/ goal$/, ''), k.count ? String(k.value) : kfmt(k.value), '', 'goal ' + (k.count ? k.target : kfmt(k.target))), tile('Best month', money(best)),
    L.kind === 'cash' ? tile('Profit', money(g.hist.reduce((t, h) => t + h.profit, 0))) : tile('Cash', money(g.bs.cash))];
  showModal('result', `<div class="mhead center" style="--c:${won ? HEX.grn : HEX.red}"><div class="medal ${won ? 'won' : 'lost'}">${svgIc(won ? 'trophy' : 'storm', 60)}</div><h2 class="ol">${won ? 'Goal reached!' : 'Not this time'}</h2><span class="ol-sm">${esc(bizName())} · ${esc(g.biz === 'idea' ? 'Your idea' : lvName(g.level))} · ${esc(L.title)}</span></div>
    <div class="mbody">${!won && g.reason ? note(esc(g.reason), 'red') : ''}<div class="tiles four">${tiles.join('')}</div>
      <div class="res-two"><div class="teach"><span class="cap">What this level teaches</span><p>${esc(lesson)}</p></div>
        <div class="revisit"><span class="cap">Lessons to revisit</span>${review.length ? review.map(([f, n]) => `<button type="button" class="rv" data-m="lesson" data-subj="${FLAGS[f].s}">${icon('book', 'sun')}<span><b>${esc(SUBJ[FLAGS[f].s])}</b><small>${esc(FLAGS[f].t)} · ${n} month${n > 1 ? 's' : ''}</small></span></button>`).join('') : '<p class="muted">No weak spots this time.</p>'}</div></div>
      ${canNext ? note(`Unlocked: <b>${esc(next === 6 ? 'Real life' : lvName(next) + ' · ' + LEVELS[next - 1].name)}</b>`, 'grn') : ''}
      <div class="foot">${canNext ? `<button class="btn primary big" data-m="next">Play ${esc(lvName(next))}</button>` : ''}<button class="btn${canNext ? '' : ' primary big'}" data-m="again" title="Same luck and events">Replay</button><button class="btn" data-m="new">New game</button></div></div>`);
}

/* ---------- Tycoon mode: start screen, save slots, milestones, rescue, yearly review ----------
   DB.game is always the game being played. Tycoon companies live in DB.slots
   (three save slots) and a Story game waits in DB.story while a company plays;
   DB.cur says which one DB.game is ('story' or a slot number). */
const isTy = g => !!(g && g.mode === 'tycoon');
function useSlot(cur){
  stopLive();
  if (DB.cur === 'story') DB.story = DB.game; else DB.slots[DB.cur] = DB.game;
  DB.cur = cur; DB.game = cur === 'story' ? (DB.story || null) : DB.slots[cur];
  save();
}
const storyGame = () => DB.cur === 'story' ? DB.game : DB.story;
const yearOf = g => Math.floor(g.month/12) + 1;
function showStart(){
  const sg = storyGame(), best = Math.max(0, ...BIZ_ORDER.map(prog)), cols = ['sun', 'blu', 'pur'];
  const slot = (c, i) => { if (!c) return '';
    const [ik] = BIZ_IC[c.biz], here = DB.cur === i, v = c.hist.length ? valuation(c).equity : c.bs.cash;
    return `<div class="slot${here ? ' here' : ''}"><button type="button" class="slot-b" data-m="slot" data-i="${i}">${icon(ik, cols[i], 'big')}
      <span class="slot-t"><b>${esc(c.name)}</b><span class="chips">${chip('Year ' + yearOf(c), 'blu')}${chip('Level ' + ROMAN[c.level - 1], 'grn')}${chip('Worth ' + kfmt(v), 'sun')}</span></span>
      <span class="slot-go${here ? ' primary' : ''}">${here ? '<span class="ol">Continue</span>' : 'Load'}</span></button>
      <button type="button" class="slot-x" data-m="del" data-i="${i}" aria-label="Delete ${esc(c.name)}">${svgIc('close', 18)}</button></div>`; };
  const free = DB.slots.findIndex(s => !s);
  const dots = [1, 2, 3, 4, 5].map(n => `<span class="sdot${best >= n ? ' on' : ''}">${best >= n ? svgIc('check', 24) : `<span class="ol">${ROMAN[n - 1]}</span>`}</span>`).join('');
  showModal('start', `<h1>Start a <em>Business</em></h1>
    <div class="start">
      <section class="mcard ty" aria-label="Tycoon"><div class="mcard-h" style="--c:${HEX.grn}">${svgIc('city', 40)}<span><b class="ol">Tycoon</b><small class="ol-sm">Grow a small start into an empire</small></span></div>
        <div class="mcard-b">${DB.slots.map(slot).join('')}
          ${free >= 0 ? `<button type="button" class="newslot" data-m="newco" data-i="${free}">${svgIc('plus', 26)}New company</button>` : `<p class="help">All 3 slots are full. Delete one for a new company.</p>`}
          <small class="muted-note">3 save slots · no end date</small></div></section>
      <section class="mcard st" aria-label="Story mode"><div class="mcard-h" style="--c:${HEX.pur}">${svgIc('book', 40)}<span><b class="ol">Story mode</b><small class="ol-sm">Learn the basics, level by level</small></span></div>
        <div class="mcard-b"><div class="sdots">${dots}</div>
          <div class="card"><b>${sg && sg.status === 'playing' ? esc(BIZ[sg.biz].name + ' · ' + lvName(sg.level)) : best ? 'Next: ' + esc(LEVELS[Math.min(4, best)].name) : 'Start with the basics'}</b><small>4 businesses × 5 levels, plus Real life.</small></div>
          <button type="button" class="btn primary big story-go" data-m="story">${sg && sg.status === 'playing' ? 'Continue Story' : 'Play Story'}</button></div></section>
    </div>`);
}
let newco = {slot:0, biz:'cafe'};
function showNewCo(slot){
  if (slot !== undefined) newco = {slot, biz:newco.biz};
  const kind = k => { const [ik, ic] = BIZ_IC[k]; return `<button type="button" class="bizc" data-kind="${k}" aria-pressed="${newco.biz === k}"><span class="bizc-top" style="--c:${HEX[ic]}">${svgIc(ik, 52)}</span>
    <span class="bizc-b"><b>${esc(TYCOON.first[k])}</b><span class="chips">${chip(money(BIZ[k].levels[1].start*envFrom(S()).cash) + ' to start', 'grn')}</span></span></button>`; };
  showModal('newco', `<div class="mhead" style="--c:${HEX.grn}">${svgIc('city', 30)}<span class="ol">New company · Slot ${newco.slot + 1}</span></div>
    <div class="mbody"><h3 class="nc-h">1. Start as</h3><div class="bizgrid four">${BIZ_ORDER.map(kind).join('')}</div>
      <label class="nc-name"><span class="cap">2. Company name</span><input id="coName" maxlength="24" value="${esc(TYCOON.names[newco.biz])}"></label>
      <div class="foot"><button class="btn primary big" data-m="costart">${svgIc('play', 26)}Start the company</button><button class="btn" data-m="home">Back</button></div></div>`);
}
function startCompany(){
  const name = ($('#coName').value || '').trim().slice(0, 24) || TYCOON.names[newco.biz];
  useSlot(newco.slot);
  DB.game = DB.slots[newco.slot] = newCompany({biz:newco.biz, name, settings:Object.assign({}, S(), {seed:Math.floor(Math.random()*1e6)})});
  meetLevel(DB.game); save(); go('play');
}
const MS_IC = {profit:['coin', 'sun'], cash:['coin', 'grn'], cust:['people', 'blu'], months:['clock', 'pur'], value:['trophy', 'sun']};
function msTarget(g, m){
  const L = custLabel(g).toLowerCase();
  switch (m.kind){
    case 'profit': return kfmt(m.t) + '+ profit in a month';
    case 'cash': return kfmt(m.t) + ' in cash';
    case 'cust': return int(m.t) + ' ' + L + ' in a month';
    case 'months': return m.t + ' months in business';
    case 'value': return 'Company worth ' + kfmt(m.t);
  }
  return '';
}
function showMilestone(){
  const g = DB.game, id = g.msNew[0], m = milestoneList(g).find(x => x.id === id); if (!m || modalKind === 'mile') return;
  const nx = milestoneList(g).find(x => x.next), offer = m.unlock === 2 && g.canUp;
  showModal('mile', `<div class="mhead center" style="--c:${HEX.grn}"><div class="medal won">${svgIc('trophy', 60)}</div><h2 class="ol">Milestone!</h2><span class="ol-sm">${esc(g.name)} · ${esc(cap1(whenLabel(g, g.month - 1)))}</span></div>
    <div class="mbody"><div class="ev-top">${icon(...(MS_IC[m.kind] || ['trophy', 'sun']), 'huge')}<span><h2>${esc(m.l)}</h2><p>${esc(msTarget(g, m))}</p></span></div>
      ${m.opens.length ? `<div class="unlocks"><span class="cap">${offer ? 'Ready to open' : 'Now open'}</span><span class="chips">${m.opens.map(t => chip(t, 'grn')).join('')}</span></div>` : ''}
      ${offer ? note('Costs more each month. Have 2–3 months of costs saved.', 'sun') : ''}
      ${nx && !offer ? `<div class="nextms">${svgIc('flag', 22)}<span>Next: <b>${esc(nx.l)}</b> · ${esc(msTarget(g, nx))}</span></div>` : ''}
      <div class="foot">${offer ? `<button class="btn primary big" data-m="up">${esc(TYCOON.up2[g.biz])} now</button><button class="btn" data-m="mdone">Later</button>`
        : `<button class="btn primary big" data-m="mdone">Keep going</button>`}<button class="btn" data-m="lesson" data-subj="${m.s}">Lesson</button></div></div>`);
}
function milesHtml(g){
  const list = milestoneList(g), k = goalKey(g);
  const row = m => { const [ik, ic] = MS_IC[m.kind] || ['trophy', 'sun'];
    const p = m.next && !k.ready ? Math.max(0, Math.min(1, k.value/k.target)) : 0;
    return `<div class="msrow${m.done ? ' done' : m.next ? ' next' : ' later'}">${m.done ? `<span class="ico grn">${svgIc('check')}</span>` : m.next ? icon(ik, ic) : `<span class="ico ink">${svgIc('lock')}</span>`}
      <span class="ms-t"><b>${esc(m.l)}</b><small>${esc(msTarget(g, m))}</small>${m.next && !k.ready ? `<span class="ms-bar"><i style="width:${p*100}%"></i></span>` : ''}
      ${m.opens.length ? `<span class="chips">${m.opens.map(t => chip(t, m.done ? 'grn' : '')).join('')}</span>` : ''}</span></div>`; };
  return `${g.canUp ? `<div class="card upcard">${icon('home', 'grn', 'big')}<span><b>${esc(TYCOON.up2[g.biz])}</b><small>Unlocked. Open it when you’re ready.</small></span><button class="btn primary" data-act="up">Open now</button></div>` : ''}
    <div class="mslist">${list.map(row).join('')}</div>
    <div class="foot"><button class="btn" data-act="close">Close</button></div>`;
}
function doUpgrade(){
  const g = DB.game; if (!g || !g.canUp) return;
  upgrade(g); if (g.msNew[0] === 'level2') g.msNew.shift();
  meetLevel(g); save(); hideModal(); rebuildBusiness(); render(); openPanel('desk');
}
function showRescue(){
  const g = DB.game; if (modalKind === 'rescue') return;
  autoOn = false; updateLiveDock();
  const o = rescueOptions(g), card = (how, ic, c, title, chips, dis) => `<button type="button" class="choice" data-m="rescue" data-how="${how}" ${dis ? 'disabled' : ''}><span class="ch-top">${icon(ic, c)}<b>${esc(title)}</b></span><span class="chips">${chips.map(([t, k]) => chip(t, k)).join('')}</span></button>`;
  showModal('rescue', `<div class="mhead center" style="--c:${HEX.red}"><div class="medal lost">${svgIc('storm', 60)}</div><h2 class="ol">Out of cash</h2><span class="ol-sm">${esc(g.name)} · short by ${money(o.gap)}</span></div>
    <div class="mbody"><div class="choices three">
      ${card('loan', 'bank', 'grn', 'Rescue loan', [['+' + money(o.amt), 'grn'], [pct(o.loan.rate, 0) + ' a year', 'red'], ['No new loans till repaid', 'red']])}
      ${o.partner ? card('partner', 'people', 'pur', 'Bring in a partner', [['+' + money(o.amt), 'grn'], ['They get ' + pct(o.partner.pct, 0), 'red']]) : card('partner', 'people', 'pur', 'Bring in a partner', [['No one will buy in', '']], true)}
      ${card('close', 'storm', 'red', 'Close and start fresh', [['Company closes', 'red'], ['New small start', 'blu']])}</div>
      <p class="help center">Lesson: cash runway. Keep 3 months of costs in the bank.</p></div>`);
}
function answerRescue(how, btn){
  const g = DB.game;
  if (how === 'close'){
    if (!btn.dataset.sure){ btn.dataset.sure = '1'; btn.querySelector('b').textContent = 'Click again to close'; return; }
    (DB.tyHist = DB.tyHist || []).push({name:g.name, biz:g.biz, months:g.month, ended:'closed'});
    const slot = DB.cur; DB.slots[slot] = DB.game = null; DB.cur = 'story'; DB.game = DB.story || null; newco.biz = g.biz; save(); hideModal(); rebuildBusiness(); render(); showNewCo(slot); return;
  }
  if (!rescue(g, how)) return;
  meetSubjects(['corpfin']); save(); hideModal(); render();
}
function showYear(){
  const g = DB.game, y = g.yr; if (!y || modalKind === 'year') return;
  const run = y.runway === null ? '12+ months' : y.runway > 12 ? '12+ months' : Math.max(0, Math.floor(y.runway)) + ' months', fx = y.fix && FLAGS[y.fix.k];
  showModal('year', `<div class="mhead center" style="--c:${HEX.blu}"><div class="medal won">${svgIc('trophy', 60)}</div><h2 class="ol">Year ${y.year} review</h2><span class="ol-sm">${esc(g.name)}</span></div>
    <div class="mbody"><div class="tiles four">${tile('Profit', money(y.profit), y.profit >= 0 ? 'grn' : 'red')}${tile('Sales growth', y.growth === null ? 'First year' : (y.growth >= 0 ? '+' : '') + pct(y.growth, 0), 'blu')}
      ${tile('Cash runway', run, y.runway !== null && y.runway < 3 ? 'red' : 'sun')}${tile('Best month', money(y.best), 'pur')}</div>
      ${fx ? `<div class="card fixnext">${icon('wrench', 'red')}<span><span class="cap">Fix next year</span><b>${esc(fx.t)}</b><small>${y.fix.n} month${y.fix.n > 1 ? 's' : ''} this year</small></span><button class="btn" data-m="lesson" data-subj="${fx.s}">Lesson</button></div>` : note('A clean year: nothing to fix.', 'grn')}
      <div class="foot"><button class="btn primary big" data-m="ydone">Keep going</button></div></div>`);
}

/* ---------- HUD: goal in a few words, and the plan + Run button ---------- */
function goalText(g, k){
  const L = BIZ[g.biz].levels[g.level];
  switch (L.kind){
    case 'cash': return `Cash ${kfmt(k.value)} of ${kfmt(k.target)}`;
    case 'netcash': return `Net cash ${kfmt(k.value)} of ${kfmt(k.target)}`;
    case 'streak': return `${L.t > 0 ? kfmt(L.t) + '+ profit' : 'Profit'}: ${k.value} of ${k.target} months`;
    case 'mrr': return `MRR ${kfmt(k.value)} of ${kfmt(k.target)}`;
    case 'stake': return `Your share ${kfmt(k.value)} of ${kfmt(k.target)}`;
  }
  return k.label;
}
const PLAN_NOUN = {prep:'cups/day', staff:{cafe:'baristas', agency:'designers'}, devs:'developers', support:'support', reps:'sales reps', order:'bags', packers:'packers'};
function planChips(g){
  const out = [];
  for (const x of decList(g)){
    if (x.id === 'loan' || x.id === 'expand') continue;
    const v = g.dec[x.id]; if (v === undefined) continue;
    if (x.kind === 'select'){ const o = x.opts.find(o => String(o[0]) === String(v)); if (o) out.push(o[1].replace(/\s*\(.*\)$/, '')); continue; }
    if (x.kind === 'check'){ if (v) out.push(x.label.replace(/\s*\(.*\)$/, '')); continue; }
    const n = typeof PLAN_NOUN[x.id] === 'object' ? PLAN_NOUN[x.id][g.biz] : PLAN_NOUN[x.id];
    out.push(n ? `${int(v)} ${n}` : x.id === 'rate' ? money(v) + '/hour' : x.id === 'pb' ? 'Basic ' + money(v) : x.id === 'pp' ? 'Pro ' + money(v) : x.id === 'pe' ? 'Enterprise ' + money(v)
      : /mkt|ads/.test(x.id) ? money(v) + ' ads' : fmtVal(x, v));
  }
  return out.slice(0, 6);
}
function updatePlan(){
  const g = DB.game, dock = $('#runDock'); if (!dock) return;
  const on = !!(g && g.status === 'playing'); dock.hidden = !on; if (!on) return;
  $('#plan').innerHTML = `<span class="plan-h"><b>Your plan</b><button type="button" data-plan="desk">Change</button></span><span class="chips">${planChips(g).map((c, i) => chip(c, ['sun', 'grn', 'pur', 'blu'][i % 4])).join('')}</span>`;
  $('#runLabel').textContent = g.event ? 'Answer the news' : g.offer ? 'Answer the offer' : 'Run ' + cap1(whenLabel(g));
  updateLiveDock();
}

function syncDec(id, v){
  const g = DB.game, el = sheetBody.querySelector(`[data-n="${id}"]`); if (!el) return;
  v = Math.min(+el.max, Math.max(+el.min, +v)); if (isNaN(v)) return; v = Math.round(v*100)/100;
  g.dec[id] = v; const x = decList(g).find(d => d.id === id); el.value = x && x.fmt === 'money2' ? v.toFixed(2) : v;
  const r = sheetBody.querySelector(`[data-r="${id}"]`); if (r){ r.value = v; r.style.setProperty('--p', (v - r.min)/((r.max - r.min) || 1)*100 + '%'); }
  const h = $('#hint'); if (h) h.innerHTML = hintInner(g);
  save(); updatePlan();
}

/* ---------- Business School: a lesson card for each subject ---------- */
let lessonView = null;
function meetSubjects(list){ let n = 0; for (const s of list) if (s && SUBJ[s] && !DB.met[s]){ DB.met[s] = 1; n++; } if (n) updateSchoolBadge(); return n; }
function meetLevel(g){ meetSubjects(BIZ[g.biz].levels[g.level].subjects || []); }
const lessonOpen = s => S().free || !!DB.met[s];
function updateSchoolBadge(){ const b = $('#badgeSchool'); if (!b) return; const n = Object.keys(SUBJ).filter(s => DB.met[s] && !DB.read[s]).length; b.hidden = !n; b.textContent = n; }
function markRead(s){ if (!DB.read[s]){ DB.read[s] = 1; save(); updateSchoolBadge(); } }
function openLesson(s){ meetSubjects([s]); lessonView = s; openPanel('library', true); }

/* Sheet events */
const sheetBody = $('#sheetBody');
sheetBody.addEventListener('input', e => { const t = e.target; if (t.dataset.r) syncDec(t.dataset.r, t.value); });
sheetBody.addEventListener('change', e => { const t = e.target, g = DB.game;
  if (t.dataset.n) syncDec(t.dataset.n, t.value);
  if (t.dataset.s && g){ g.dec[t.dataset.s] = t.value; save(); }
  if (t.dataset.k && g){ g.dec[t.dataset.k] = t.checked; save(); }
  if (t.dataset.set){ S()[t.dataset.set] = t.checked; save(); toast('Saved'); if (t.dataset.set === 'free') updateSchoolBadge(); } });
sheetBody.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-tab],[data-rtab],[data-step],[data-seg]'); if (!t) return; const g = DB.game, a = t.dataset.act;
  if (t.dataset.tab){ tab = t.dataset.tab; renderPanel(); return; }
  if (t.dataset.rtab){ rtab = t.dataset.rtab; renderPanel(); return; }
  if (t.dataset.step){ const id = t.dataset.step, el = sheetBody.querySelector(`[data-n="${id}"]`); if (el){ syncDec(id, (+g.dec[id] || 0) + (+t.dataset.dir)*(+el.step || 1)); if (inside) schedIn(); } return; }
  if (t.dataset.seg){ g.dec[t.dataset.seg] = t.dataset.v; save(); renderPanel(); updatePlan(); if (inside) schedIn(); return; }
  if (a === 'run') return doRun();
  if (a === 'go-market'){ closePanel(); if (marketSlot && !inside){ player.position.set(marketSlot.door.x - 3, 0, marketSlot.door.z); player.rotation.y = Math.PI/2; camYaw = -Math.PI/2; } return; }
  if (a && a.startsWith('go-')) return openPanel(a.slice(3));
  if (a === 'pitch') return pitch(g);
  if (a && a.startsWith('of-')) return answerOffer(g, a.slice(3));
  if (a === 'lesson') return openLesson(t.dataset.subj);
  if (a === 'lessons'){ lessonView = null; renderPanel(); return; }
  if (a === 'close') return closePanel();
  if (a === 'new'){ closePanel(); return showStart(); }
  if (a === 'miles') return openPanel('miles');
  if (a === 'up') return doUpgrade();
  if (a === 'diff'){ S().diff = t.dataset.diff; save(); renderPanel(); return; }
  if (a === 'abandon'){ if (t.dataset.sure){ stopLive(); if (typeof DB.cur === 'number'){ DB.slots[DB.cur] = null; DB.cur = 'story'; DB.game = DB.story || null; } else DB.game = null; save(); closePanel(); rebuildBusiness(); render(); showStart(); } else { t.dataset.sure = '1'; t.textContent = 'Click again to abandon'; } }
});
$('#sheetClose').onclick = closePanel;
sheetBody.addEventListener('change', () => updatePlan());
$('#runBtn').onclick = () => doRun();
$('#dTop').addEventListener('click', e => { if (e.target.closest('[data-miles]')) openPanel('miles'); });
$('#dTop').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-miles]')){ e.preventDefault(); e.stopPropagation(); openPanel('miles'); } });
$('#plan').addEventListener('click', e => { if (e.target.closest('[data-plan]')) openPanel('desk'); });
$('#bPlaces').onclick = () => openPanel('places');
$('#bReport').onclick = () => openPanel('news');
$('#bBank').onclick = () => openPanel('bank');
$('#bLibrary').onclick = () => openPanel('library');
updateSchoolBadge();
$('#bMenu').onclick = () => openPanel('menu');

/* ---------- The live month: a short time-lapse with a mid-month moment ----------
   Run plays the month as 30 days. The numbers come from the engine: a dry run of
   stepMonth on a copy gives the month's totals, and daySplit spreads them over the
   days. When a moment pauses the clock, the answer changes the copy's totals and
   the rest of the month blends towards them. At day 30 the real stepMonth runs, so
   the report always matches what you watched. */
const SPEED = {1:1.25, 2:2.5, auto:2.5};          // days per second (1× is about 24 s a month)
const CUST_L = {cafe:'Customers', saas:'Sign-ups', shop:'Orders', agency:'Hours billed'};
const MOM_IC = {beans:['box','blu'], sick:['people','red'], office:['cup','grn'], review:['news','red'], bulk:['box','sun'], outage:['storm','red'], feature:['bulb','sun'],
  adprice:['mega','red'], shoutout:['mega','pur'], bug:['wrench','red'], courier:['box','red'], influencer:['eye','pur'], scuffed:['bag','red'], platformsale:['tag','sun'],
  tiredads:['mega','blu'], rush:['pen','sun'], offsick:['people','red'], pitch:['trophy','pur'], redo:['pen','red'], tools:['laptop','blu'], late:['box','sun'],
  bigorder:['coin','grn'], unhappy:['news','red'], shorthelp:['people','red']};
let autoOn = false, autoWait = 0, momTimer = null;
const speed = () => DB.speed || '2';
const custLabel = g => g.biz === 'idea' ? cap1((g.idea.unit || 'sale') + 's') : CUST_L[g.biz];
function project(g, fn){
  const c = JSON.parse(JSON.stringify(g)); if (fn) fn(c); c.moment = null; c.event = null;
  const r = stepMonth(c); if (!r.ok) return {err:r.msg};
  return {rev:c.last.rev, cust:c.last.cust || 0, cash:c.bs.cash, ni:c.last.ni};
}
const liveW = (L, day) => { const d = Math.max(0, Math.min(30, day)), i = Math.floor(d); return i >= 30 ? 1 : L.cum[i] + L.w[i]*(d - i); };
function liveVal(L, k, day = L.day){
  const b = L.base, w0 = liveW(L, b.day), t = w0 >= 1 ? 1 : (liveW(L, day) - w0)/(1 - w0);
  return b[k] + (L.tgt[k] - b[k])*t;
}
function rebase(L, tgt){ L.base = {day:L.day, rev:liveVal(L, 'rev'), cust:liveVal(L, 'cust'), cash:liveVal(L, 'cash')}; L.tgt = tgt; }
function doRun(){
  const g = DB.game; if (!g || g.status !== 'playing') return;
  if (live) return skipLive();
  if (g.event) return showEvent();
  if (g.offer){ openPanel('investor'); return toast('Answer the investor offer first'); }
  const p = project(g); if (p.err){ autoOn = false; updateLiveDock(); return toast(p.err); }
  if (speed() === 'auto') autoOn = true;
  drawMoment(g); save();
  if (reduceMotion()){ if (g.moment) return showMoment(); return finishLive(); }
  const w = daySplit(g), cum = [0]; w.forEach((x, i) => cum.push(cum[i] + x));
  live = {day:0, w, cum, m0:g.month, cash0:g.bs.cash, base:{day:0, rev:0, cust:0, cash:g.bs.cash}, tgt:p, daily:[], shownDay:0, paused:false, dirty:false};
  prevCash = Math.round(g.bs.cash);
  closePanel(); document.body.classList.add('live-on'); updateLiveDock(); liveTick(0);
}
function stopLive(){ cleanErrand(); live = null; autoOn = false; clearInterval(momTimer); document.body.classList.remove('live-on'); $('#weekPill').hidden = true; }
function skipLive(){
  const L = live; if (!L) return;
  const g = DB.game, stop = g.moment ? g.moment.day : 30;
  if (L.paused) return;
  if (errand) return toast('Finish or ignore the errand first');
  L.day = Math.max(L.day, stop - 0.001); liveTick(0.01);
}
/* Called from the frame loop. */
function liveTick(dt){
  const L = live, g = DB.game; if (!L || !g) return;
  if (L.dirty && !panel && !modalKind){ L.dirty = false; const p = project(g); if (!p.err) rebase(L, p); }
  if (!L.paused && !panel && !modalKind) L.day = Math.min(30, L.day + dt*(errand ? ERRAND_SPEED : SPEED[speed()]));
  if (g.moment && !L.paused && !errand && L.day >= g.moment.day){
    const v = momentView(g);
    if (!(v && v.errand && !reduceMotion() && startErrand(v))){ L.day = g.moment.day; L.paused = true; updateWeek(); showMoment(); return; }
  }
  if (errand) errandTick(dt);
  const whole = Math.floor(L.day);
  const burst = whole - L.shownDay > 2;
  while (L.shownDay < whole){ const i = L.shownDay; L.daily[i] = liveVal(L, 'rev', i + 1) - liveVal(L, 'rev', i); L.shownDay++; if (L.daily[i] > 0.5 && !burst) coinPop(L.daily[i]); }
  updateWeek(); updateLiveCard();
  if (L.day >= 30){ const r = errandMonthEnd(); finishLive(); if (r) showErrResult(r); }
}
function finishLive(){
  const g = DB.game, m0 = g.month; live = null; document.body.classList.remove('live-on');
  $('#weekPill').hidden = true;
  runMonth();
  if (g.month === m0){ autoOn = false; updateLiveDock(); return; }
  if (g.status !== 'playing'){ autoOn = false; updateLiveDock(); return; }
  if (autoOn && speed() === 'auto'){
    const o = g.last, low = o && o.ni < 0 && g.bs.cash < 3*-o.ni;
    if (low){ autoOn = false; toast('Auto paused · cash is low'); }
    else autoWait = 1.6;
  }
  updateLiveDock();
  if (!autoOn) openPanel('news');
}
/* Auto-run: start the next month once nothing needs you. */
function autoTick(dt){
  const g = DB.game;
  if (!autoOn || live || speed() !== 'auto') return;
  updateLiveCard();
  if (!g || g.status !== 'playing'){ autoOn = false; updateLiveDock(); return; }
  if (panel || modalKind || g.event || g.offer) return;
  autoWait -= dt; if (autoWait <= 0) doRun();
}
function setSpeed(s){
  DB.speed = s; save();
  if (s === 'auto'){ if (!autoOn){ autoOn = true; autoWait = live ? 0 : 0.8; } }
  else autoOn = false;
  updateLiveDock();
}
/* The dock: plan + Run, or the live card while a month plays (and between auto months). */
function updateLiveDock(){
  const g = DB.game, card = $('#live'); if (!card) return;
  const on = !!(g && g.status === 'playing' && (live || autoOn));
  card.hidden = !on; $('#plan').hidden = on; $('#runBtn').hidden = on;
  if (!on) return;
  const sp = speed();
  card.innerHTML = `<div class="live-h"><b id="lvTitle"></b><span id="lvDay"></span></div>
    <div class="live-tiles"><div class="lt grn"><span>Sales</span><b id="lvSales"></b></div><div class="lt blu"><span>${esc(custLabel(g))}</span><b id="lvCust"></b></div></div>
    <div class="live-bars" id="lvBars" role="img" aria-label="Sales by day">${'<i></i>'.repeat(30)}</div>
    <div class="live-ctl"><div class="speed" role="group" aria-label="Speed">${[['1', '1×'], ['2', '2×'], ['auto', 'Auto']].map(([k, l]) => `<button type="button" data-speed="${k}" aria-pressed="${sp === k}">${sp === k ? `<span class="ol-sm">${l}</span>` : l}</button>`).join('')}</div>
      ${live ? `<button type="button" class="skip" data-live="skip">Skip ›</button>` : `<button type="button" class="skip" data-live="stop">Stop</button>`}</div>`;
  updateLiveCard();
}
function updateLiveCard(){
  const g = DB.game, L = live; if (!g || $('#live').hidden) return;
  const mon = MONTHS[(L ? L.m0 : g.month - 1) % 12];
  if (!L){ const o = g.last; $('#lvTitle').textContent = o ? `${mon} done` : 'Auto-run';
    $('#lvDay').textContent = autoWait > 0 && !panel && !modalKind ? 'Next month…' : 'Paused';
    $('#lvSales').textContent = o ? money(o.rev) : '—'; $('#lvCust').textContent = o ? int(o.cust || 0) : '—';
    const bars = $('#lvBars').children; for (let i = 0; i < 30; i++){ bars[i].style.height = '6%'; bars[i].className = ''; } return; }
  const fs = FEAT(g.level).season || g.biz === 'idea' || isTy(g);
  $('#lvTitle').textContent = (fs ? mon : 'Month ' + (L.m0 + 1)) + ' so far';
  $('#lvDay').textContent = `Day ${Math.max(1, Math.ceil(L.day))} of 30`;
  $('#lvSales').textContent = money(liveVal(L, 'rev')); $('#lvCust').textContent = int(liveVal(L, 'cust'));
  const all = []; for (let i = 0; i < 30; i++) all.push(i < L.shownDay ? L.daily[i] : liveVal(L, 'rev', i + 1) - liveVal(L, 'rev', i));
  const mx = Math.max(1, ...all), bars = $('#lvBars').children;
  for (let i = 0; i < 30; i++){ const done = i < L.shownDay; bars[i].className = done ? 'on' : ''; bars[i].style.height = done ? Math.max(6, all[i]/mx*100) + '%' : '6%'; }
  const c = $('#dCash'); if (c){ const b = c.querySelector('b'); if (b) b.textContent = Math.round(liveVal(L, 'cash')).toLocaleString('en-US'); }
}
function updateWeek(){
  const L = live, el = $('#weekPill'); if (!L){ el.hidden = true; return; }
  const day = Math.max(1, Math.ceil(L.day)), wk = Math.min(4, Math.floor((day - 1)/7.5) + 1);
  const segs = [0, 1, 2, 3].map(i => { const f = Math.max(0, Math.min(1, (L.day - i*7.5)/7.5)); return `<i style="--f:${(f*100).toFixed(1)}%"></i>`; }).join('');
  el.hidden = false; el.classList.toggle('paused', L.paused || !!errand);
  el.innerHTML = `${L.paused ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>` : ''}<span class="ol-sm">${L.paused ? 'Paused · ' : errand ? 'Errand time: slowed · ' : ''}Week ${wk} · Day ${day}</span><span class="wk" role="img" aria-label="Day ${day} of 30">${segs}</span>`;
  const top = $('#dTop').getBoundingClientRect(); el.style.top = Math.round(top.bottom + 8) + 'px';
}
/* A coin rising over your business for each day's takings. */
function coinPop(v){
  if (!bizSlot || inside || document.hidden) return;
  const p = new THREE.Vector3(bizSlot.door.x + (Math.random() - 0.5)*5, 5.5 + Math.random(), bizSlot.door.z + 1).project(camera);
  const off = p.z > 1 || Math.abs(p.x) > 0.95 || Math.abs(p.y) > 0.9, c = $('#dCash');
  if (off && (!c || live.shownDay % 3)) return;            // off screen: a smaller pop by your cash every few days
  const el = document.createElement('span'); el.className = 'coinpop ol' + (off ? ' at-cash' : ''); el.textContent = '+' + kfmt(v);
  if (off){ const r = c.getBoundingClientRect(); el.style.left = (r.left + r.width*0.55) + 'px'; el.style.top = (r.bottom + 14) + 'px'; }
  else { el.style.left = ((p.x + 1)/2*innerWidth) + 'px'; el.style.top = ((1 - p.y)/2*innerHeight) + 'px'; }
  document.body.appendChild(el); setTimeout(() => el.remove(), 1400);
}
/* The mid-month moment card (news-card style, A/B choices with effect chips). */
function showMoment(){
  const g = DB.game, v = momentView(g); if (!v) return;
  if (modalKind === 'moment') return;
  const [ik, ic] = MOM_IC[v.id] || ['clip', 'blu'], cols = ['sun', 'grn', 'blu'], auto = autoOn && speed() === 'auto';
  const where = g.biz === 'idea' ? g.idea.name : BIZ[g.biz].name;
  showModal('moment', `<div class="mhead" style="--c:${HEX.sun}">${svgIc('clock', 30)}<span class="ol">Day ${v.day} · ${esc(where)}</span></div>
    <div class="mbody"><div class="ev-top">${icon(ik, ic, 'huge')}<span><h2>${esc(v.title)}</h2><p>${esc(v.text)}</p></span></div>
      <div class="choices two">${v.choices.map((c, i) => `<button type="button" class="choice" data-m="mom" data-i="${i}"><span class="ch-top"><span class="ico ${cols[i % 3]}"><b class="ol">${'AB'[i]}</b></span><b>${esc(c.l)}</b></span>
        <span class="chips">${c.chips.map(([t, k]) => chip(t, k)).join('')}</span></button>`).join('')}</div>
      <div class="mom-foot"><small>Lesson: ${esc(SUBJ[v.choices[0].s] || '')}</small>${auto ? `<span class="chip blu" id="momAuto">Auto picks ${'AB'[v.safe]} in 10 s</span>` : '<small>Effects last the rest of the month</small>'}</div></div>`);
  clearInterval(momTimer);
  if (auto){ let n = 10; momTimer = setInterval(() => { n--; const el = $('#momAuto'); if (el) el.textContent = `Auto picks ${'AB'[v.safe]} in ${n} s`;
    if (n <= 0){ clearInterval(momTimer); if (modalKind === 'moment'){ toast('Auto picked: ' + v.choices[v.safe].l); answerMoment(v.safe); } } }, 1000); }
}
function answerMoment(i){
  clearInterval(momTimer);
  const g = DB.game, v = momentView(g); if (!v) return;
  chooseMoment(g, i); meetSubjects([v.choices[i].s]); save(); hideModal();
  const L = live;
  if (!L) return finishLive();          // reduced motion: no time-lapse
  const p = project(g); if (!p.err) rebase(L, p);
  L.paused = false; L.dirty = false; updateWeek();
}
$('#live').addEventListener('click', e => {
  const b = e.target.closest('[data-speed],[data-live]'); if (!b) return;
  if (b.dataset.speed) return setSpeed(b.dataset.speed);
  if (b.dataset.live === 'skip') skipLive();
  if (b.dataset.live === 'stop'){ autoOn = false; updateLiveDock(); }
});

/* ---------- Errands: big café events played in the town ----------
   When the live month reaches an errand moment, the clock slows (1 day every
   5 s), an errand card appears and a beacon marks where to go. Bean run: buy at
   the Corner Shop, carry the crate back to the café door. Inspection: go into the
   café and fix 3 hazards in 30 s. The engine grades it (resolveErrand). */
const ERRAND_SPEED = 0.2;                 // days per second while an errand runs
let errand = null;
const ERR_IC = {shop:['box', 'blu'], inspect:['clip', 'pur']};
function shopSlot(){
  const fs = bldgs.filter(s => s.roles && s.roles[0] === 'filler' && !s.parkPlot);
  return fs.find(s => s.dressed && fileId(s.dressed) === 'corner-shop') || fs.find(s => s.fillerIndex % 8 === 0) || fs[0] || null;
}
/* Start the errand for moment view v; false when it can't be played here (then the quick card is used). */
function startErrand(v){
  const g = DB.game;
  if (v.errand === 'shop' && (!marketSlot || !marketModel())) return false;
  if (v.errand === 'inspect' && !interiorModel()) return false;
  errand = {kind:v.errand, v, step:'go', qty:0, sup:'budget', found:0, timer:0, hazards:[], tgt:null};
  if (v.errand === 'shop'){ Object.assign(errand, {trip:shopTrip(g, g.moment), cart:{}, seen:{}}); errand.tgt = {errand:'market', name:'the supermarket', verb:'Enter the supermarket', door:marketSlot.door, r:3.6}; targets.unshift(errand.tgt); setBeacon(marketSlot.door); }
  else { setBeacon(bizSlot.door); if (inside) setTimeout(() => { if (errand && errand.step === 'go' && inside) startInspection(); }, 600); }
  if (hasAssistant(g) && v.errand === 'shop' && autoOn && speed() === 'auto'){ sendSam(); return true; }
  document.body.classList.add('errand-on'); renderErrand(); updateWeek();
  return true;
}
function renderStock(el){
  const t = stock.trip, gr = gradeTrip(t, stock.cart), sp = DB.game.st.spare, it = t.items[t.key];
  el.hidden = false;
  el.innerHTML = `<div class="er-h shine stockup"><span class="ol">Stock up</span><span class="er-left">Optional</span></div>
    <div class="er-b"><ul class="er-list">${t.list.map(l => { const have = gr.units[l.id] || 0, done = have >= l.need*0.95;
      return `<li class="${done ? 'done' : ''}"><span class="bx">${done ? svgIc('check', 14) : ''}</span>${esc(t.items[l.id].name)}<em>${Math.round(have*10)/10} of ≈ ${l.need} ${t.items[l.id].unit}</em></li>`; }).join('')}</ul>
      ${sp && sp.qty > 0 && sp.id === t.key ? `<small class="er-hint">Spare now: ${Math.round(sp.qty)} ${it.unit}</small>` : ''}
      <div class="er-meter"><span><b>Spent</b><b>${money(gr.spent)}</b></span><i><i style="width:${Math.min(100, gr.spent/t.budget*100)}%"></i></i></div>
      <div class="er-meter"><span><b>Trolley</b><b>${Math.round(gr.weight)} of ${t.cap} kg</b></span><i class="tr${gr.over ? ' over' : ''}"><i style="width:${Math.min(100, gr.weight/t.cap*100)}%"></i></i></div>
      <small class="er-hint">Covers your next shortage · stale in 2 months</small></div>`;
}
function renderErrand(){
  const el = $('#errand'), g = DB.game, L = live;
  if (!errand && stock) return renderStock(el);
  if (!errand || errand.step === 'task'){ el.hidden = true; return; }
  const v = errand.v, left = L ? Math.max(0, Math.ceil(v.out - L.day)) : 0, [ik, ic] = ERR_IC[errand.kind];
  const steps = errand.kind === 'shop' ? [['go', 'Go to the supermarket'], ['shop', 'Shop the list'], ['carry', 'Bring it to ' + BIZ_PLACE[g.biz]]] : [['go', 'Go inside your café'], ['task', 'Fix 3 hazards in 30 s']];
  const cur = errand.kind === 'shop' ? ({go:0, shop:1, carry:2})[errand.step] || 0 : 0;
  el.hidden = false;
  if (errand.step === 'sam'){
    el.innerHTML = `<div class="er-h shine"><span class="ol">Errand</span><span class="er-left" id="erLeft">${left > 0 ? left + ' day' + (left > 1 ? 's' : '') + ' left' : 'Late!'}</span></div>
      <div class="er-b"><div class="er-top">${icon(ik, ic, 'big')}<span><b>${esc(v.title)}</b><small>${esc(v.text)}</small></span></div>
        <p class="er-sam">${icon('people', 'grn', 'sm')}<span>Sam is doing the run</span></p></div>`;
    return;
  }
  if (errand.kind === 'shop' && errand.step === 'shop' && errand.trip){
    const t = errand.trip, gr = gradeTrip(t, errand.cart);
    el.innerHTML = `<div class="er-h shine"><span class="ol">Shopping list</span><span class="er-left" id="erLeft">${left > 0 ? left + ' day' + (left > 1 ? 's' : '') + ' left' : 'Late!'}</span></div>
      <div class="er-b"><ul class="er-list">${t.list.map(l => { const it = t.items[l.id], have = gr.units[l.id] || 0, done = have >= l.need*0.95, sold = t.soldOut && l.id === t.soldOut.id && errand.seen[l.id + ':' + t.soldOut.b];
        return `<li class="${done ? 'done' : sold ? 'warn' : ''}"><span class="bx">${done ? svgIc('check', 14) : sold ? '!' : ''}</span>${esc(it.name)}<em>${done ? Math.round(have*10)/10 + ' ' + it.unit : sold ? '1 brand sold out' : l.need + ' ' + it.unit}</em></li>`; }).join('')}</ul>
        <div class="er-meter"><span><b>Budget</b><b>${money(gr.spent)} of ${money(t.budget)}</b></span><i class="${gr.overBudget ? 'over' : ''}"><i style="width:${Math.min(100, gr.spent/t.budget*100)}%"></i></i></div>
        <div class="er-meter"><span><b>Trolley</b><b>${Math.round(gr.weight)} of ${t.cap} kg</b></span><i class="tr${gr.over ? ' over' : ''}"><i style="width:${Math.min(100, gr.weight/t.cap*100)}%"></i></i></div>
        <small class="er-hint">Pay at a till when you’re done</small></div>`;
    return;
  }
  el.innerHTML = `<div class="er-h shine"><span class="ol">Errand</span><span class="er-left" id="erLeft">${left > 0 ? left + ' day' + (left > 1 ? 's' : '') + ' left' : 'Late!'}</span></div>
    <div class="er-b"><div class="er-top">${icon(ik, ic, 'big')}<span><b>${esc(v.title)}</b><small>${esc(v.text)}</small></span></div>
      <ol class="er-steps">${steps.map(([k, t], i) => `<li class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"><span>${i < cur ? svgIc('check', 16) : i + 1}</span>${esc(t)}${i === cur && errand.tgt ? ` <em id="erDist"></em>` : ''}</li>`).join('')}</ol>
      <div class="er-btns">${errand.kind === 'shop' && errand.step === 'go' && hasAssistant(g) ? `<button type="button" class="btn primary" data-er="sam">Send Sam</button>` : ''}<button type="button" class="btn" data-er="ignore">Ignore</button></div></div>`;
  errandDist();
}
function errandDist(){ const d = $('#erDist'); if (!d || !errand || !errand.tgt || inside) { if (d) d.textContent = ''; return; } d.textContent = '· ' + Math.round(Math.hypot(errand.tgt.door.x - player.position.x, errand.tgt.door.z - player.position.z)) + ' m'; }
let erAcc = 0;
function errandTick(dt){
  if (!errand) return;
  const L = live, v = errand.v;
  if (beacon){ beacon.position.y = 7 + Math.sin(T*3)*0.4; beacon.rotation.y += dt*1.5; beacon.visible = !inside; }
  if (errand.step === 'task' && !panel && !modalKind){
    errand.timer -= dt; errand.hazards.forEach(h => { if (h.ring.visible) h.ring.scale.setScalar(1 + Math.sin(T*6)*0.08); });
    updateInspectHud(); if (errand.timer <= 0) return finishInspection();
  }
  erAcc += dt; if (erAcc > 0.25){ erAcc = 0; errandDist(); const lf = $('#erLeft'); if (lf && L){ const left = Math.ceil(v.out - L.day); lf.textContent = left > 0 ? left + ' day' + (left > 1 ? 's' : '') + ' left' : 'Late!'; lf.classList.toggle('late', left <= 0); } }
  // Out of beans: sales stall until the crate arrives.
  if (errand.kind === 'shop' && errand.trip && errand.trip.key && L && !errand.stalled && L.day >= v.out){ errand.stalled = true; const p = project(DB.game, c => resolveErrand(c, null)); if (!p.err) rebase(L, p); toast('Out of ' + SUPPLY[errand.trip.key].name + '! Sales have stopped'); }
  if (errand.kind === 'inspect' && L && errand.step === 'go' && L.day >= v.out) finishErrand(null);
}
/* The 3D beacon over where to go. */
let beacon = null;
function setBeacon(door){
  clearBeacon();
  beacon = new THREE.Group();
  const gold = new THREE.MeshBasicMaterial({color:0xFFC21A});
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), gold); cone.rotation.x = Math.PI; beacon.add(cone);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.16, 8, 24), gold); ring.position.y = 1.4; ring.rotation.x = Math.PI/2; beacon.add(ring);
  beacon.position.set(door.x, 7, door.z); scene.add(beacon);
}
function clearBeacon(){ if (beacon){ scene.remove(beacon); beacon = null; } }
/* Carrying the crate of beans back. */
let crate = null;
function holdCrate(on){
  if (crate){ player.remove(crate); crate = null; }
  if (!on) return;
  crate = new THREE.Group(); addBox(crate, 0.7, 0.45, 0.5, 0xA86B3C, 0, 0, 0); addBox(crate, 0.5, 0.12, 0.32, 0x5A3A22, 0, 0.26, 0);
  crate.position.set(0, 1.05, 0.5); player.add(crate);
}
function errandAct(t){
  if (!errand) return;
  if (t.errand === 'market') return enterMarket();
  if (t.errand === 'shop') return showErrShop();
  if (t.errand === 'deliver'){ const a = Math.max(1, Math.ceil(live ? live.day : 30)); return finishErrand(errand.paid ? tripRes(a) : {arrive:a, qty:errand.qty, sup:errand.sup}); }
  if (t.errand === 'hazard') return fixHazard(t.i);
}
/* The Corner Shop window: which beans, how many. */
function showErrShop(){
  const g = DB.game, L = live, today = Math.max(1, Math.ceil(L ? L.day : 15)), need = beanNeed(g, today);
  if (!errand.qty) errand.qty = need;
  const q = errand.qty, cost = q*BEAN[errand.sup]*g.env.cost, lasts = Math.min(40, today + q*BEAN.cups/cupsPerDay(g)), w = x => Math.max(0, Math.min(100, x/30*100));
  const sup = (k, nm, chips) => `<button type="button" class="esup${errand.sup === k ? ' on' : ''}" data-sup="${k}" aria-pressed="${errand.sup === k}"><span class="bean ${k}"></span><span><b>${nm}</b><span class="chips">${chips.map(([t, c]) => chip(t, c)).join('')}</span></span></button>`;
  showModal('errshop', `<div class="mhead" style="--c:${HEX.blu}">${svgIc('cart', 30)}<span><small class="ol-sm">Errand · step 2 of 3</small><span class="ol">${MKT_NAME}</span></span></div>
    <div class="mbody"><h3 class="eh">Which beans?</h3><div class="esups">${sup('budget', 'Budget beans', [[money2(BEAN.budget*g.env.cost) + '/kg', ''], ['Same taste as now', 'grn']])}${sup('premium', 'Premium beans', [[money2(BEAN.premium*g.env.cost) + '/kg', ''], ['+ reputation', 'grn']])}</div>
      <h3 class="eh">How many bags?</h3>
      <div class="eqty"><div class="stepper"><button type="button" data-q="-1" aria-label="Fewer">−</button><span>${q}</span><button type="button" data-q="1" aria-label="More">+</button></div>
        <div class="ecov"><div class="ebar" role="img" aria-label="${q} kg last until day ${Math.floor(lasts)}"><i class="past" style="width:${w(today)}%"></i><i class="cov" style="left:${w(today)}%;width:${w(lasts) - w(today)}%"></i></div>
          <div class="elabs"><span>Today · day ${today}</span><span>Lasts to day ${Math.floor(lasts)}</span><span>Month ends</span></div></div></div>
      <div class="tiles">${tile('You need', '≈ ' + need + ' kg', 'blu')}${tile('Cost', money(cost), 'red')}${tile('Cash after', money(g.bs.cash - cost), 'sun')}</div>
      <div class="foot"><button class="btn primary big" data-m="ebuy">Buy ${q} kg and carry</button><button class="btn" data-m="eleave">Leave</button></div>
      <p class="help">${q > need*1.3 ? 'Too many: some will go stale.' : q < need ? 'Too few: you’ll run out again.' : 'Enough to last the month.'}</p></div>`);
}
function errShopClick(t){
  const g = DB.game;
  if (t.dataset.sup){ errand.sup = t.dataset.sup; modalKind = null; return showErrShop(); }
  if (t.dataset.q){ errand.qty = Math.max(1, Math.min(60, errand.qty + +t.dataset.q)); modalKind = null; return showErrShop(); }
  if (t.dataset.m === 'eleave'){ hideModal(); return; }
  if (t.dataset.m === 'ebuy'){
    const cost = errand.qty*BEAN[errand.sup]*g.env.cost; if (g.bs.cash < cost) return toast('Not enough cash');
    hideModal(); errand.step = 'carry'; holdCrate(true);
    const i = targets.indexOf(errand.tgt); if (i >= 0) targets.splice(i, 1);
    errand.tgt = {errand:'deliver', name:bizName(), verb:'Deliver the beans', door:bizSlot.door, r:3.4}; targets.unshift(errand.tgt); setBeacon(bizSlot.door);
    renderErrand();
  }
}
/* The inspection mini-task inside the café. */
const HAZ = [['spill', 'Mop the spill'], ['bin', 'Empty the bin'], ['fridge', 'Close the fridge']];
function hazardSpots(){
  const B = iBounds, pts = [], avoid = inTargets.map(t => t.door).concat([{x:player.position.x, z:player.position.z}, {x:player.position.x, z:player.position.z - 1}]);
  for (let x = B.minX + 0.9; x <= B.maxX - 0.9; x += 0.5) for (let z = B.minZ + 0.9; z <= B.maxZ - 1.2; z += 0.5){
    if (iObstacles.some(o => x > o.minX - 0.75 && x < o.maxX + 0.75 && z > o.minZ - 0.75 && z < o.maxZ + 0.75)) continue;
    if (avoid.some(d => Math.hypot(d.x - x, d.z - z) < 1.7)) continue;
    pts.push({x, z}); }
  if (pts.length < 3) return null;
  const out = [pts[Math.floor(pts.length*0.37)]];
  while (out.length < 3){ let best = null, bd = -1; for (const p of pts){ const d = Math.min(...out.map(o => Math.hypot(o.x - p.x, o.z - p.z))); if (d > bd){ bd = d; best = p; } } out.push(best); }
  return out;
}
function makeHazard(kind, p){
  const g = new THREE.Group(), parts = {};
  if (kind === 'spill'){ const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 20), mat(0xFFFFFF)); d.position.y = 0.02; g.add(d); parts.fix = [d]; const c = addBox(g, 0.18, 0.18, 0.3, 0xBFE6FF, 0.3, 0.09, 0.1); parts.fix.push(c); }
  if (kind === 'bin'){ addBox(g, 0.5, 0.7, 0.5, 0x4A4F59, 0, 0.35, 0); addBox(g, 0.58, 0.08, 0.58, 0x2B3140, 0, 0.74, 0);
    parts.fix = [addBox(g, 0.22, 0.22, 0.22, 0xF4C430, -0.08, 0.9, 0), addBox(g, 0.2, 0.18, 0.2, 0xFFFFFF, 0.12, 0.88, 0.05), addBox(g, 0.2, 0.16, 0.24, 0xFF6B5A, 0.45, 0.08, 0.2)]; }
  if (kind === 'fridge'){ addBox(g, 0.9, 1.7, 0.7, 0xFFFFFF, 0, 0.85, 0); addBox(g, 0.78, 1.5, 0.05, 0xFFE9A8, 0, 0.85, 0.33);
    const hinge = new THREE.Group(); hinge.position.set(0.45, 0, 0.36); g.add(hinge); addBox(hinge, 0.88, 1.6, 0.06, 0xBFE6FF, -0.44, 0.85, 0); hinge.rotation.y = -1.2; parts.door = hinge; }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 32), new THREE.MeshBasicMaterial({color:0xFFC21A, transparent:true, opacity:0.95}));
  ring.rotation.x = -Math.PI/2; ring.position.y = 0.03; g.add(ring);
  g.position.set(p.x, 0, p.z); iRoom.add(g);
  return Object.assign({kind, g, ring, done:false}, parts);
}
function startInspection(){
  const spots = iRoom && hazardSpots(); if (!spots){ finishErrand({found:3}); return; }
  errand.step = 'task'; errand.timer = 30; errand.found = 0;
  errand.hazards = HAZ.map(([k], i) => makeHazard(k, spots[i]));
  errand.hazards.forEach((h, i) => { h.tgt = {errand:'hazard', i, name:HAZ[i][1], verb:HAZ[i][1], door:{x:spots[i].x, z:spots[i].z}, r:1.4}; inTargets.unshift(h.tgt); });
  clearBeacon(); renderErrand(); $('#inspectHud').hidden = false; updateInspectHud();
  toast('Find the 3 hazards!');
}
function fixHazard(i){
  const h = errand && errand.hazards[i]; if (!h || h.done) return;
  h.done = true; h.ring.visible = false; (h.fix || []).forEach(o => o.visible = false); if (h.door) h.door.rotation.y = 0;
  const j = inTargets.indexOf(h.tgt); if (j >= 0) inTargets.splice(j, 1); nearTarget = null;
  errand.found++; updateInspectHud();
  if (errand.found >= 3) setTimeout(finishInspection, 500);
}
function updateInspectHud(){
  const el = $('#inspectHud'); if (!errand || errand.step !== 'task'){ el.hidden = true; return; }
  const t = Math.max(0, errand.timer);
  el.innerHTML = `<div class="ih-h shine">${svgIc('clip', 26)}<span class="ol">Health inspection: find 3 hazards</span><b class="ol">0:${String(Math.ceil(t)).padStart(2, '0')}</b></div>
    <div class="ih-b"><div class="ih-bar" role="img" aria-label="${Math.ceil(t)} seconds left"><i style="width:${t/30*100}%"></i></div>
      <div class="ih-row"><span class="ih-dots">${[0, 1, 2].map(i => `<span class="${i < errand.found ? 'on' : ''}">${i < errand.found ? svgIc('check', 16) : ''}</span>`).join('')}</span><small>Walk up and press E (or tap)</small></div></div>`;
}
function finishInspection(){
  if (!errand || errand.kind !== 'inspect') return;
  const found = errand.found, late = live && live.day > errand.v.out;
  finishErrand({found, late});
}
const BIZ_PLACE = {cafe:'the café', shop:'the warehouse', agency:'the studio', saas:'the office', idea:'your business'};
/* Sam, the café's assistant, walks the pavements to the supermarket, shops and walks back with the crate. */
let sam = null;
function samPath(a, b){
  const near = p => { let bi = 0, bd = 1e9; WALK.nodes.forEach(([x, z], i) => { const d = Math.hypot(x - p.x, z - p.z); if (d < bd){ bd = d; bi = i; } }); return bi; };
  const st = near(a), en = near(b), prev = new Array(WALK.nodes.length).fill(-1), q = [st], seen = new Set([st]);
  while (q.length){ const n = q.shift(); if (n === en) break; for (const m of WALK.adj[n]) if (!seen.has(m)){ seen.add(m); prev[m] = n; q.push(m); } }
  const out = []; for (let n = en; n !== -1; n = prev[n]) out.unshift({x:WALK.nodes[n][0], z:WALK.nodes[n][1]});
  return [{x:a.x, z:a.z}].concat(out, [{x:b.x, z:b.z}]);
}
function sendSam(){
  const g = DB.game; if (!errand || errand.kind !== 'shop' || !hasAssistant(g) || !marketSlot || !bizSlot) return;
  errand.step = 'sam'; clearBeacon(); const i = targets.indexOf(errand.tgt); if (i >= 0) targets.splice(i, 1); errand.tgt = null;
  const pp = makePerson(0xF4C430, 0x1F2430, C.skin[2], 0x3B2A20, 'staff:cafe', 1); pp.position.set(bizSlot.door.x, 0, bizSlot.door.z);
  sam = {g:pp, path:samPath(bizSlot.door, marketSlot.door), i:0, phase:'out', wait:0, late:Math.random() < 0.2};
  document.body.classList.add('errand-on'); renderErrand(); updateWeek(); toast('Sam is on the way');
}
function samTick(dt){
  const S = sam; if (!S || panel || modalKind) return;
  if (S.phase === 'shop'){ S.wait -= dt; if (S.wait <= 0){ S.phase = 'back'; S.path = S.path.slice().reverse(); S.i = 0; S.g.visible = true; addBox(S.g, 0.6, 0.4, 0.45, 0xA86B3C, 0, 1.05, 0.45); } return; }
  const tg = S.path[S.i + 1];
  if (!tg){ if (S.phase === 'out'){ S.phase = 'shop'; S.wait = 3 + (S.late ? 5 : 0); S.g.visible = false; }
    else { const r = samResolve(Math.max(1, Math.ceil(live ? live.day : 30))); if (r) afterErrand(r); } return; }
  const p = S.g.position, dx = tg.x - p.x, dz = tg.z - p.z, d = Math.hypot(dx, dz), step = 8*dt;
  if (d <= step){ p.x = tg.x; p.z = tg.z; S.i++; } else { p.x += dx/d*step; p.z += dz/d*step; S.g.rotation.y = Math.atan2(dx, dz); }
  animatePerson(S.g, T, true);
}
function samResolve(arrive){
  const g = DB.game, mo = g.moment; if (!errand || !mo) return null;
  const res = autoTrip(g, mo, arrive, false), trip = errand.trip, gr = gradeTrip(trip, res.cart);
  const r = resolveErrand(g, res); cleanErrand(); if (r){ r.by = 'assistant'; r.info = {trip, gr, fee:gr.over ? trip.delivery : 0}; } return r;
}
function errandAssistant(){ sendSam(); }
/* Grade it, rebase the live month, show the result card. */
function finishErrand(res){
  if (!errand) return;
  const info = errand.paid ? {trip:errand.trip, gr:errand.paid.gr, fee:errand.paid.fee} : null;
  const r = resolveErrand(DB.game, res); cleanErrand(); if (r){ r.info = info; afterErrand(r); }
}
function afterErrand(r){
  const g = DB.game; save();
  if (live){ const p = project(g); if (!p.err) rebase(live, p); }
  meetSubjects([r.errand === 'shop' ? 'ops' : 'law']);
  showErrResult(r); updateWeek();
}
function cleanErrand(){
  if (sam){ scene.remove(sam.g); const k = people.indexOf(sam.g); if (k >= 0) people.splice(k, 1); sam = null; }
  if (!errand) return;
  holdTrolley(false);
  const i = targets.indexOf(errand.tgt); if (i >= 0) targets.splice(i, 1);
  (errand.hazards || []).forEach(h => { if (h.g.parent) h.g.parent.remove(h.g); const j = inTargets.indexOf(h.tgt); if (j >= 0) inTargets.splice(j, 1); });
  clearBeacon(); holdCrate(false); errand = null; nearTarget = null;
  document.body.classList.remove('errand-on'); $('#errand').hidden = true; $('#inspectHud').hidden = true;
}
/* At day 30 an errand still open counts as not done (the crate, if bought, arrives too late to help). */
function errandMonthEnd(){
  if (!errand) return null;
  if (errand.step === 'sam') return samResolve(30);
  const info = errand.paid ? {trip:errand.trip, gr:errand.paid.gr, fee:errand.paid.fee} : null;
  const res = errand.kind === 'shop' ? (errand.step === 'carry' ? (errand.paid ? tripRes(30) : {arrive:30, qty:errand.qty, sup:errand.sup}) : null) : (errand.step === 'task' ? {found:errand.found, late:true} : null);
  const r = resolveErrand(DB.game, res); cleanErrand(); if (r) r.info = info; return r;
}
function showErrResult(r){
  const g = DB.game, shop = r.errand === 'shop', good = shop ? !r.ignored && r.lost === 0 : r.pass;
  const trip = shop && r.trip && r.info, T = trip ? r.info.trip : null;
  const kn = r.key ? SUPPLY[r.key].name : 'supplies', Kn = kn[0].toUpperCase() + kn.slice(1);
  const title = shop ? (r.ignored ? (r.key ? 'Out of ' + kn : 'Supplies missed') : r.lost > 0 ? Kn + ' arrived late' : trip ? 'Shopping done' : Kn + ' restocked') : (r.pass ? 'Inspection passed' : 'Inspection failed');
  const sub = r.by === 'assistant' ? 'Sam did the run' : r.ignored ? 'Errand ignored' : 'Errand done';
  const star = on => `<span class="estar${on ? ' on' : ''}">${svgIc('star', 30)}</span>`;
  const tiles = trip ? [tile(r.late ? 'Late' : 'On time', r.late ? r.late + ' day' + (r.late > 1 ? 's' : '') : 'No lost days', r.late ? 'red' : 'grn'),
      tile('List', (T.list.length - r.missing.length) + ' of ' + T.list.length, r.complete ? 'grn' : 'red', r.missing.length ? 'missing ' + r.missing.map(id => T.items[id].name.toLowerCase()).join(', ') : 'all there'),
      tile('Value', Math.round((r.value || 0)*100) + '%', r.value >= 0.9 ? 'grn' : 'sun', 'of the best prices'),
      tile('Spent', money2(r.cost), r.cost <= T.budget ? 'grn' : 'red', 'of ' + money(T.budget) + (r.info.fee ? ' + delivery' : ''))]
    : shop ? (r.ignored ? [tile(r.key ? 'Days without ' + kn : 'Team', r.key ? String(Math.round(r.lost)) : 'Running on empty', 'red'), tile('Lost sales', '≈ ' + money(r.lostSales), 'red'), tile('Reputation', 'Down', 'red')]
      : [tile(r.late ? 'Late' : 'On time', r.late ? r.late + ' day' + (r.late > 1 ? 's' : '') : 'No lost days', r.late ? 'red' : 'grn'), tile('Bought', r.qty + ' bags', r.stars[1] ? 'grn' : 'sun', 'needed ≈ ' + r.need), tile(r.sup === 'premium' ? 'Premium beans' : 'Budget beans', money(r.cost), r.sup === 'premium' ? 'grn' : 'sun', r.sup === 'premium' ? '+ reputation' : 'Premium: + reputation')])
    : [tile('Hazards fixed', r.found + ' of 3', r.pass ? 'grn' : 'red'), tile('Fine', r.pass ? 'None' : money(r.cost), r.pass ? 'grn' : 'red'), tile('Days closed', r.pass ? '0' : '1', r.pass ? 'grn' : 'red')];
  const missed = trip ? tripMissed(T, r.info.gr) : null;
  const warn = missed && !r.ignored ? note(`Missed: ${esc(missed.name)} were cheaper per unit at ${esc(missed.brand)}. That saves <b>${money(missed.save)}</b>.`, 'sun') : r.ignored ? note(`Lesson: small problems grow. This cost ≈ <b>${money(r.lostSales + r.cost)}</b>.`, 'red')
    : r.lostSales > 0 ? note(`Lost ≈ <b>${money(r.lostSales)}</b> in sales while ${BIZ_PLACE[g.biz]} waited.`, 'sun')
    : r.ignoreCost > 0 ? note(`Ignored, it would have cost ≈ <b>${money(r.ignoreCost)}</b>${shop ? ' and months of lower reputation' : ''}.`, 'red')
    : note(r.ignored ? 'The team ran on empty: the product slipped.' : 'Ignored, team morale and the product would slip.', 'red');
  showModal('errres', `<div class="mhead center" style="--c:${good ? HEX.grn : HEX.red}"><div class="estars">${(r.stars.length ? r.stars : [false, false, false]).map(star).join('')}</div><h2 class="ol">${esc(title)}</h2><span class="ol-sm">${esc(sub)} · day ${Math.min(30, Math.ceil(live ? live.day : 30))} of 30</span></div>
    <div class="mbody"><div class="tiles">${tiles.join('')}</div>${warn}
      <div class="foot"><button class="btn primary big" data-m="errok">Back to the month</button><button class="btn" data-m="lesson" data-subj="${trip ? 'unitecon' : shop ? 'ops' : 'law'}">Lesson</button></div></div>`);
}
$('#errand').addEventListener('click', e => {
  const b = e.target.closest('[data-er]'); if (!b || !errand) return;
  if (b.dataset.er === 'sam') errandAssistant();
  if (b.dataset.er === 'ignore'){ if (!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Sure? Tap again'; return; } finishErrand(null); }
});

/* ---------- The supermarket (east district) ----------
   A walk-in place: the bean run sends you here with a random list (shopTrip in
   the engine). Push a trolley, read the aisle signs, look at each shelf bay (one
   brand per bay, so comparing means walking), pay at a till, carry it back. */
const MKT_NAME = 'Green Basket';
let stock = null, marketSlot = null, iKind = 'biz', pushing = false, trolleyObj = null, browseTrip = null;
let shelfN = 0, shelfQty = 0, tillLane = 1, payTrade = false, bayHi = null, bayTags = [];
const marketModel = () => pickModel(['interior:supermarket'], 0);
const AISLE_NAME = a => a <= 4 ? 'Aisle ' + a + ' · ' + SHOP_AISLES[a - 1] : SHOP_AISLES[a - 1];
function makeMarket(){
  marketSlot = makeBuilding({x:63, z:0, w:18, d:12, h:7, color:0xFFF1D6, roofColor:0x2ECC71, face:'w', sign:[MKT_NAME, 'Supermarket'], role:'place:supermarket'});
  targets.push({id:'market', name:'the supermarket', verb:'Enter the supermarket', door:marketSlot.door, r:3.6});
  DOORS.push(marketSlot.door);
  [[52, -24], [68, -24], [60, -20], [52, 24], [68, 24], [60, 20]].forEach(([x, z]) => makeTree(x, z, 1));
}
/* Car park bays and the trolley shelter in front of the supermarket (once models are in). */
function placeMarketYard(){
  if (!marketSlot) return;
  const dz = marketSlot.door.z;
  for (let i = 0; i < 7; i++){ const z = -7.5 + i*2.5; if (Math.abs(z - dz) < 2.4) continue; put4('car-park-bay', 53.6, z, Math.PI/2, false); }
  const m = marketSlot.dressed, ts = m && m.markers.trolley_spot;
  if (ts){ const w = marketSlot.group.localToWorld(ts.clone()); put4('trolley-shelter', w.x + 0.75 - 1.6, w.z, -Math.PI/2); }
}
const sess = () => errand && errand.kind === 'shop' && errand.step === 'shop' ? errand : stock;   // the trolley you are filling
const mktTrip = () => sess() ? sess().trip : (browseTrip = browseTrip || shopTrip(DB.game, null));
const shopping = () => !!sess();
function enterMarket(){
  const g = DB.game, m = marketModel();
  if (!g || g.status !== 'playing'){ toast('Start a business first'); return; }
  if (!m){ if (errand && errand.kind === 'shop' && errand.step === 'go') return showErrShop(); return toast('The supermarket opens soon'); }
  fadeThen(MKT_NAME, () => {
    const onErrand = errand && errand.kind === 'shop' && (errand.step === 'go' || errand.step === 'shop');
    if (onErrand){ errand.step = 'shop'; errand.cart = errand.cart || {}; errand.seen = errand.seen || {}; clearBeacon(); }
    else if (SHOP_KEY[g.biz]) stock = {trip:shopTrip(g, null), cart:{}, seen:{}};
    iKind = 'market'; document.body.classList.add('in-market'); buildInterior(m); fillMarket(); inside = true; nearTarget = null; iScene.add(player);
    const dr = iRoom.userData.door; player.position.set(dr.x, 0, dr.z - 1.4); player.rotation.y = Math.PI;
    camPos.set(player.position.x*0.4, 12, iBounds.maxZ + 10); camLook = null;
    if (sess()) holdTrolley(true);
    renderErrand();
    toast(onErrand ? 'Yellow tags mark your list. Tap a shelf.' : stock ? 'Stock up if you like. Spare stock lasts 2 months.' : 'Nothing to stock up on today. Have a look around.');
  });
}
/* Products on every bay, the cashiers and a few shoppers; a target for each bay and till. */
function fillMarket(){
  const trip = mktTrip(), M = iRoom.userData.M;
  iDyn.clear(); iPeople.length = 0;
  for (let a = 1; a <= 4; a++){ const bd = iModel.boards['board_aisle_' + a]; if (bd) paintBoard(iRoom, bd, [a + ' · ' + SHOP_AISLES[a - 1]]); }
  for (const e of (M.shelf || [])){
    const pr = trip.bays[e.i]; if (!pr) continue;
    const it = trip.items[pr.id], br = it.brands[pr.b];
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(e.q), right = new THREE.Vector3(1, 0, 0).applyQuaternion(e.q);
    inTargets.push({shop:'bay', n:e.i, id:pr.id, img:{model:it.model, col:br.col, out:!!br.soldOut}, name:it.name, verb:br.soldOut ? it.name + ': sold out' : it.name + ' · ' + br.n, door:{x:e.p.x + fwd.x*0.8, z:e.p.z + fwd.z*0.8}, r:0.8, p:e.p.clone(), fwd, right});
    if (br.soldOut) continue;
    const pm = pickModel(['product:' + it.model], 0); if (!pm) continue;
    const w = Math.max(0.12, pm.box.max.x - pm.box.min.x) + 0.05, k = Math.max(1, Math.min(6, Math.floor(1.1/w)));
    const levels = e.i >= 46 && e.i <= 48 ? [0.3] : [0.36, 0.86, 1.36];
    for (const y of levels) for (let j = 0; j < k; j++){
      const o = cloneModel(pm, {paint:br.col}); o.quaternion.copy(e.q);
      o.position.copy(e.p).addScaledVector(right, -0.55 + w/2 + j*(1.1/k)).addScaledVector(fwd, -0.28); o.position.y = e.p.y + y; iDyn.add(o); }
  }
  const person = (roles, e, v) => { const grp = new THREE.Group(); grp.userData.look = {shirt:SHIRTS[(v*3) % SHIRTS.length], pants:PANTS[v % PANTS.length], skin:SKINS[(v*5) % SKINS.length], hair:HAIRS[(v*7) % HAIRS.length], roles, variant:v};
    dressPerson(grp); if (!grp.children.length) return; grp.position.copy(e.p); grp.quaternion.copy(e.q); grp.userData.t = v; iDyn.add(grp); iPeople.push(grp); };
  (M.staff || []).forEach((e, i) => person(['staff:supermarket', 'townsperson'], e, 40 + i));
  (M.aisle || []).forEach((e, i) => { if (i % 2) person(['townsperson'], {p:e.p.clone().add(new THREE.Vector3(0, 0, 1.2 - i)), q:e.q}, 50 + i); });
  makeBayMarks();
  const lanes = [(M.checkout || [])[0], (M.checkout || [])[1], (M.selfcheck || [])[0]];
  lanes.forEach((e, i) => { if (e) inTargets.push({shop:'till', lane:i, name:i < 2 ? 'Till ' + (i + 1) : 'Self-checkout', verb:i < 2 ? 'Pay at Till ' + (i + 1) : 'Self-checkout', door:{x:e.p.x, z:e.p.z}, r:1.4}); });
}
/* A yellow frame on the shelf you are at, and a bobbing tag over every shelf with something on your list. */
function makeBayMarks(){
  const gold = new THREE.MeshBasicMaterial({color:0xFFC21A}), floor = new THREE.MeshBasicMaterial({color:0x3A86FF, transparent:true, opacity:0.5, depthWrite:false});
  bayHi = new THREE.Group();
  [[1.16, 0.06, 0, 1.78], [1.16, 0.06, 0, 0.12], [0.06, 1.7, -0.58, 0.95], [0.06, 1.7, 0.58, 0.95]].forEach(([w, h, x, y]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), gold); b.position.set(x, y, 0.02); bayHi.add(b); });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), floor); fl.rotation.x = -Math.PI/2; fl.position.set(0, 0.03, 0.55); bayHi.add(fl);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 4), new THREE.MeshBasicMaterial({color:0x3A86FF})); arrow.rotation.x = Math.PI; arrow.position.set(0, 2.75, 0); arrow.name = 'arrow'; bayHi.add(arrow);
  bayHi.visible = false; iDyn.add(bayHi);
  bayTags = [];
  for (const t of inTargets){ if (t.shop !== 'bay') continue;
    const tag = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), gold); tag.scale.y = 1.4;
    tag.position.copy(t.p).addScaledVector(t.fwd, 0.05); tag.position.y = t.p.y + 2.25; tag.userData = {id:t.id, y:tag.position.y, t}; iDyn.add(tag); bayTags.push(tag); }
  updateBayTags();
}
/* Tags only over list items you still need. */
function updateBayTags(){
  const S = sess(), trip = S && S.trip, gr = S ? gradeTrip(trip, S.cart) : null;
  for (const tag of bayTags){ const l = trip && trip.list.find(x => x.id === tag.userData.id); tag.visible = !!l && (gr.units[l.id] || 0) < l.need*0.95; }
}
/* Which shelf you are at: the bay you stand in front of and face. Stays put until you are clearly at the next one. */
function pickBay(p, cur){
  const fx = Math.sin(player.rotation.y), fz = Math.cos(player.rotation.y);
  let best = null, bs = 1e9;
  for (const t of inTargets){ if (t.shop !== 'bay') continue;
    const dx = p.x - t.p.x, dz = p.z - t.p.z, lx = dx*t.right.x + dz*t.right.z, lz = dx*t.fwd.x + dz*t.fwd.z;
    if (lz < 0.1 || lz > 2.0) continue;
    const half = t === cur ? 0.85 : 0.6; if (Math.abs(lx) > half) continue;
    const away = fx*t.fwd.x + fz*t.fwd.z > 0.3;   // your back is to it
    const sc = Math.abs(lx) + Math.max(0, lz - 0.9)*0.5 + (away ? 0.9 : 0) - (t === cur ? 0.3 : 0);
    if (sc < bs){ bs = sc; best = t; } }
  return best;
}
/* Tap a shelf to open it. */
function tapShelf(cx, cy){
  const r = canvas.getBoundingClientRect(), rc = new THREE.Raycaster();
  rc.setFromCamera(new THREE.Vector2((cx - r.left)/r.width*2 - 1, -(cy - r.top)/r.height*2 + 1), camera);
  const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const hit = rc.intersectObjects([iRoom, iDyn], true).find(h => shown(h.object) && h.object.parent !== bayHi);
  if (!hit) return false;
  let best = hit.object.userData.t || null, bd = best ? -1 : 1e9;
  for (const t of inTargets){ if (t.shop !== 'bay') continue;
    const dx = hit.point.x - t.p.x, dz = hit.point.z - t.p.z, lx = dx*t.right.x + dz*t.right.z, lz = dx*t.fwd.x + dz*t.fwd.z;
    if (Math.abs(lx) < 0.6 && lz > -0.9 && lz < 0.7 && hit.point.y < t.p.y + 2.2){
      const pz = (player.position.x - t.p.x)*t.fwd.x + (player.position.z - t.p.z)*t.fwd.z;   // the side you stand on wins on back-to-back shelves
      const d = Math.abs(lx) + Math.abs(lz)*0.3 + (pz < 0 ? 1 : 0); if (d < bd){ bd = d; best = t; } } }
  if (!best) return false;
  if (Math.hypot(best.door.x - player.position.x, best.door.z - player.position.z) > 6){ toast('Walk closer to that shelf'); return true; }
  showShelf(best.n); return true;
}
/* The trolley you push while shopping, with what you have picked in its basket. */
function holdTrolley(on){
  if (trolleyObj){ player.remove(trolleyObj.o); trolleyObj = null; }
  pushing = !!on; if (!on) return;
  const m = pickModel(['extra:trolley'], 0);
  let o, basket = null;
  if (m){ o = cloneModel(m, null); o.traverse(q => { if (baseName(q.name) === 'basket') basket = q; }); }
  else { o = new THREE.Group(); addBox(o, 0.65, 0.5, 0.9, 0xFFFFFF, 0, 0.8, 0.45); basket = new THREE.Group(); basket.position.set(0, 0.6, 0.45); o.add(basket); }
  o.position.set(0, 0, 0.45); player.add(o); trolleyObj = {o, basket, items:new THREE.Group()};
  if (basket) basket.add(trolleyObj.items);
  refreshBasket();
}
function refreshBasket(){
  updateBayTags();
  if (!trolleyObj || !sess()) return;
  const T = trolleyObj.items; T.clear(); let n = 0;
  for (const [k, packs] of Object.entries(sess().cart || {})){ if (!(packs > 0)) continue;
    const [id, b] = k.split(':'), it = sess().trip.items[id], pm = pickModel(['product:' + it.model], 0); if (!pm) continue;
    for (let j = 0; j < Math.min(3, packs) && n < 9; j++, n++){ const o = cloneModel(pm, {paint:it.brands[+b].col}); o.scale.setScalar(0.7);
      o.position.set(((n % 3) - 1)*0.17, Math.floor(n/3)*0.16, ((Math.floor(n/3) % 2) - 0.5)*0.12); T.add(o); } }
}
/* The shelf window: the brand on this bay, what you have seen elsewhere, how many to take. */
function showShelf(n){
  const trip = mktTrip(), pr = trip.bays[n]; if (!pr) return;
  const g = DB.game, it = trip.items[pr.id], br = it.brands[pr.b], key = pr.id + ':' + pr.b, l = trip.list.find(x => x.id === pr.id), act = shopping();
  if (act) sess().seen[key] = true;
  if (shelfN !== n){ shelfN = n; const have = act ? (sess().cart[key] || 0) : 0, got = act ? (gradeTrip(trip, sess().cart).units[pr.id] || 0) - have*br.size : 0;
    shelfQty = have || (l ? Math.max(1, Math.ceil(Math.max(0, l.need - got)/br.size - 1e-9)) : 1); }
  const unitP = b => b.price/b.size, u = it.unit, fmtU = v => (v < 1 ? money2(v) : money2(v)) + '/' + (u === 'cups' ? 'cup' : u === 'L' ? 'L' : u === 'kg' ? 'kg' : u.replace(/s$/, ''));
  const cart = act ? Object.assign({}, sess().cart, {[key]:br.soldOut ? 0 : shelfQty}) : {}, grNow = act ? gradeTrip(trip, cart) : null;
  const got = act ? gradeTrip(trip, sess().cart).units[pr.id] || 0 : 0, cost = packsCost(br, shelfQty);
  const seen = act ? it.brands.map((b, i) => [b, i]).filter(([b, i]) => i !== pr.b && sess().seen[pr.id + ':' + i]) : [];
  const chips = [chip(br.size + ' ' + u, ''), chip(money2(br.price), '')].concat(br.deal ? [chip('3 for 2', 'red')] : [], br.tier === 2 ? [chip('+ reputation', 'grn')] : []);
  showModal('shelf', `<div class="mhead" style="--c:${HEX.blu}">${svgIc('box', 30)}<span><small class="ol-sm">${esc(n === 49 ? 'Deals stand' : AISLE_NAME(it.aisle))}</small><span class="ol">${esc(it.name)}</span></span>
      ${l ? `<span class="mh-chips">${chip('Need ≈ ' + l.need + ' ' + u)}${chip('In trolley ' + Math.round(got*10)/10 + ' ' + u)}</span>` : `<span class="mh-chips">${chip('Not on your list')}</span>`}</div>
    <div class="mbody">
      <div class="brandc${br.soldOut ? ' out' : ''}"><span class="pack" style="background:#${br.col.toString(16).padStart(6, '0')}"></span>
        <span class="bc-t"><b>${esc(br.n)}</b><span class="chips">${br.soldOut ? chip('Sold out', 'red') : chips.join('')}</span></span>
        <span class="bc-u">${br.soldOut ? '' : `<b>${fmtU(unitP(br))}</b>${br.deal ? `<small>${fmtU(unitP(br)*2/3)} in the deal</small>` : ''}`}</span></div>
      ${seen.length ? `<div class="seen"><span class="cap">Seen on other shelves</span>${seen.map(([b]) => `<span class="seen-r"><b>${esc(b.n)}</b><span>${b.soldOut ? 'Sold out' : b.size + ' ' + u + ' · ' + money2(b.price)}</span><em>${b.soldOut ? '' : fmtU(unitP(b))}</em></span>`).join('')}</div>`
        : act && l ? `<p class="help">Other brands are on other shelves in this aisle.</p>` : ''}
      ${!act ? note('Nothing to buy today. Come back on an errand.', 'blu') : br.soldOut ? note('Sold out. Look for another brand.', 'red') : `
      <div class="eqty"><div class="stepper"><button type="button" data-q="-1" aria-label="Fewer">−</button><span>${shelfQty}</span><button type="button" data-q="1" aria-label="More">+</button></div>
        <span class="eq-l">${shelfQty === 1 ? 'pack' : 'packs'} = <b>${Math.round(shelfQty*br.size*10)/10} ${u}</b></span></div>
      <div class="tiles">${tile('Cost', money2(cost), 'red')}${tile('Budget left', money2(trip.budget - grNow.spent), trip.budget - grNow.spent < 0 ? 'red' : 'sun')}${tile('Trolley', Math.round(grNow.weight) + ' / ' + trip.cap + ' kg', grNow.over ? 'red' : 'blu')}</div>
      ${grNow.over ? note('Too heavy: home delivery ' + money2(trip.delivery) + ' at the till.', 'red') : ''}`}
      <div class="foot">${act && !br.soldOut ? `<button class="btn primary big" data-m="sput">${sess().cart[key] ? 'Change to ' + shelfQty : 'Put ' + shelfQty + ' in the trolley'}</button>${sess().cart[key] ? `<button class="btn" data-m="srem">Remove</button>` : ''}` : ''}<button class="btn" data-m="sback">Back</button></div>
      <p class="help">Compare price per ${u === 'cups' ? 'cup' : u.replace(/s$/, '')}, not per pack.</p></div>`);
}
function shelfClick(t){
  const trip = mktTrip(), pr = trip.bays[shelfN], key = pr.id + ':' + pr.b;
  if (t.dataset.q){ shelfQty = Math.max(1, Math.min(99, shelfQty + +t.dataset.q)); modalKind = null; return showShelf(shelfN); }
  if (t.dataset.m === 'sput'){ sess().cart[key] = shelfQty; refreshBasket(); renderErrand(); hideModal(); shelfN = 0; return; }
  if (t.dataset.m === 'srem'){ delete sess().cart[key]; refreshBasket(); renderErrand(); hideModal(); shelfN = 0; return; }
  if (t.dataset.m === 'sback'){ hideModal(); shelfN = 0; }
}
/* The checkout: which till (queue time) and how to pay. */
function tillDays(trip, i){ return i < 2 ? 0.1 + trip.tills[i]*0.4 : 0.15; }
function showCheckout(lane){
  if (!shopping()) return toast(errand && errand.step === 'carry' ? 'Paid already. Take it to the café' : 'Nothing to pay for');
  const g = DB.game, trip = sess().trip, gr = gradeTrip(trip, sess().cart);
  if (!gr.lines.length) return toast('Your trolley is empty');
  if (lane !== undefined) tillLane = lane;
  const selfOk = gr.lines.length <= 6; if (tillLane === 2 && !selfOk) tillLane = 1;
  const tradeOk = FEAT(g.level).loan, fee = gr.over ? trip.delivery : 0, total = Math.round((gr.spent + fee)*100)/100;
  if (!tradeOk) payTrade = false;
  const L = (i, nm, chipsHtml, dis) => `<button type="button" class="lane" data-lane="${i}" aria-pressed="${tillLane === i}" ${dis ? 'disabled' : ''}><b>${nm}</b><span class="chips">${chipsHtml}</span></button>`;
  const dd = d => d < 0.3 ? 'quick' : '≈ ' + (Math.round(d*2)/2 || 0.5) + ' day' + (d > 1.1 ? 's' : '');
  const short = !payTrade && g.bs.cash < total;
  showModal('till', `<div class="mhead" style="--c:${HEX.grn}">${svgIc('cart', 30)}<span class="ol">Checkout</span><span class="mh-chips">${chip(stock ? 'Stock up · spare lasts 2 months' : 'Day ' + Math.ceil(live ? live.day : 0) + ' · due by day ' + errand.v.out)}</span></div>
    <div class="mbody till-b"><div class="till-l"><h3 class="eh">Which till?</h3>
      ${L(0, 'Till 1', chip(trip.tills[0] + ' waiting', trip.tills[0] > 1 ? 'red' : '') + chip(dd(tillDays(trip, 0))))}
      ${L(1, 'Till 2', chip(trip.tills[1] + ' waiting', trip.tills[1] > 1 ? 'red' : '') + chip(dd(tillDays(trip, 1))))}
      ${L(2, 'Self-checkout', chip('Free now', 'grn') + chip(selfOk ? 'Scan yourself' : 'Up to 6 lines', selfOk ? '' : 'red'), !selfOk)}
      <h3 class="eh">Pay with</h3><div class="seg pay" role="group" aria-label="Pay with"><button type="button" data-pay="cash" aria-pressed="${!payTrade}">Cash now</button><button type="button" data-pay="trade" aria-pressed="${payTrade}" ${tradeOk ? '' : 'disabled'}>${tradeOk ? 'Trade account' : 'Trade account · Level IV'}</button></div>
      ${payTrade ? '<p class="help">Billed at the end of next month.</p>' : ''}</div>
      <div class="receipt"><h3 class="eh">Your trolley</h3>${gr.lines.map(x => `<span class="rc-r"><span>${esc(x.n)} × ${x.packs}${x.deal ? ' ' + chip('3 for 2', 'grn') : ''}</span><span>${money2(x.cost)}</span></span>`).join('')}
        ${fee ? `<span class="rc-r red"><span>Home delivery (${Math.round(gr.weight)} kg)</span><span>${money2(fee)}</span></span>` : ''}
        <span class="rc-r tot"><span>Total</span><span>${money2(total)}</span></span>
        ${chip('Budget ' + money(trip.budget) + ' · ' + (total <= trip.budget ? money2(trip.budget - total) + ' left' : money2(total - trip.budget) + ' over'), total <= trip.budget ? 'grn' : 'red')}
        ${gr.missing.length ? note('Still missing: ' + gr.missing.map(id => trip.items[id].name).join(', '), 'sun') : ''}</div>
      <div class="foot wide"><button class="btn primary big" data-m="tpay" ${short ? 'disabled' : ''}>${short ? 'Not enough cash' : (tillLane < 2 ? 'Queue at Till ' + (tillLane + 1) + ' and pay ' : 'Scan and pay ') + money2(total)}</button><button class="btn" data-m="tback">Keep shopping</button></div></div>`);
}
function tillClick(t){
  if (t.dataset.lane){ tillLane = +t.dataset.lane; modalKind = null; return showCheckout(); }
  if (t.dataset.pay){ payTrade = t.dataset.pay === 'trade'; modalKind = null; return showCheckout(); }
  if (t.dataset.m === 'tback'){ hideModal(); return; }
  if (t.dataset.m === 'tpay'){
    const trip = sess().trip, gr = gradeTrip(trip, sess().cart), fee = gr.over ? trip.delivery : 0;
    if (stock){   // stocking up: pay, and the key supply waits as spare stock
      const g = DB.game, r = buySpare(g, trip, gr, payTrade);
      if (live){ live.day = Math.min(29.9, live.day + tillDays(trip, tillLane)); const pj = project(g); if (!pj.err) rebase(live, pj); }
      hideModal(); stock = null; holdTrolley(false); renderErrand(); save(); updateHud();
      return toast(r.qty ? `Stocked up: ${Math.round(r.qty)} ${trip.items[trip.key].unit} spare` : 'Paid');
    }
    errand.paid = {gr, fee, trade:payTrade};
    if (live) live.day = Math.min(29.9, live.day + tillDays(trip, tillLane));
    hideModal(); errand.step = 'carry'; holdTrolley(false); holdCrate(true);
    const i = targets.indexOf(errand.tgt); if (i >= 0) targets.splice(i, 1);
    errand.tgt = {errand:'deliver', name:bizName(), verb:'Deliver the shopping', door:bizSlot.door, r:3.4}; targets.unshift(errand.tgt); setBeacon(bizSlot.door);
    renderErrand(); toast(fee ? 'Paid. The rest comes by van.' : 'Paid. Take it to ' + BIZ_PLACE[DB.game.biz] + '.');
  }
}
/* The trip's grade as the engine's errand result. */
function tripRes(arrive){
  const p = errand.paid, gr = p.gr;
  return {arrive, qty:gr.keyQty, spent:Math.round((gr.spent + p.fee)*100)/100, missing:gr.missing, premium:gr.premium, value:gr.value, complete:gr.complete, trade:p.trade};
}
/* "Missed" on the result card: the list item where price per unit would have saved most. */
function tripMissed(trip, gr){
  let best = null;
  for (const l of trip.list){ const mine = gr.lines.filter(x => x.id === l.id); if (!mine.length) continue;
    const paid = mine.reduce((s, x) => s + x.cost, 0), save = paid - bestCost(trip, l.id, l.need);
    if (save > 0.5 && (!best || save > best.save)){ const it = trip.items[l.id], b = it.brands.filter(x => !x.soldOut).sort((a, c) => a.price/a.size - c.price/c.size)[0]; best = {save, name:it.name, brand:b.n}; } }
  return best;
}



/* ---------- Modals: setup, event, result ---------- */
let lessonBack = null;
function showModal(kind, html){ modalKind = kind; document.body.classList.add('modal-open'); $('#modalBox').className = 'modal-box k-' + kind; $('#modalBox').innerHTML = html; $('#modal').hidden = false; const b = $('#modalBox').querySelector('button'); if (b) b.focus(); }
function hideModal(){ modalKind = null; document.body.classList.remove('modal-open'); $('#modal').hidden = true; }
$('#modalBox').addEventListener('click', e => {
  const t = e.target.closest('[data-m],[data-biz],[data-lvl],[data-kind],[data-sup],[data-q],[data-lane],[data-pay]'); if (!t) return; const pk = DB.pick, g = DB.game;
  if (modalKind === 'shelf' && (t.dataset.q || ['sput', 'srem', 'sback'].includes(t.dataset.m))) return shelfClick(t);
  if (modalKind === 'till' && (t.dataset.lane || t.dataset.pay || ['tpay', 'tback'].includes(t.dataset.m))) return tillClick(t);
  if (modalKind === 'errshop' && (t.dataset.sup || t.dataset.q || t.dataset.m === 'ebuy' || t.dataset.m === 'eleave')) return errShopClick(t);
  if (t.dataset.m === 'errok'){ hideModal(); render(); return; }
  if (t.dataset.kind){ const nm = $('#coName'), was = nm && nm.value === TYCOON.names[newco.biz]; newco.biz = t.dataset.kind; modalKind = null; showNewCo(); if (!was && nm && nm.value) $('#coName').value = nm.value; return; }
  if (t.dataset.biz){ pk.biz = t.dataset.biz; if (!unlocked(pk.biz, pk.level)) pk.level = 1; save(); modalKind = null; showSetup(); return; }
  if (t.dataset.lvl){ pk.level = +t.dataset.lvl; save(); modalKind = null; showSetup(); return; }
  const m = t.dataset.m;
  if (m === 'start'){ hideModal(); startGame(); }
  if (m === 'cont'){ useSlot('story'); hideModal(); rebuildBusiness(); render(); }
  if (m === 'story'){ modalKind = null; showSetup(); }
  if (m === 'home'){ modalKind = null; showStart(); }
  if (m === 'newco'){ modalKind = null; showNewCo(+t.dataset.i); }
  if (m === 'costart') startCompany();
  if (m === 'slot'){ const i = +t.dataset.i; if (DB.cur !== i) useSlot(i); hideModal(); rebuildBusiness(); render(); }
  if (m === 'del'){ const i = +t.dataset.i; if (!t.dataset.sure){ t.dataset.sure = '1'; t.classList.add('sure'); t.setAttribute('aria-label', 'Click again to delete'); toast('Click × again to delete'); return; }
    if (DB.cur === i){ stopLive(); DB.cur = 'story'; DB.game = DB.story || null; rebuildBusiness(); render(); } DB.slots[i] = null; save(); modalKind = null; showStart(); }
  if (m === 'up') doUpgrade();
  if (m === 'mdone'){ g.msNew.shift(); save(); hideModal(); rebuildBusiness(); render(); }
  if (m === 'ydone'){ g.yrSeen = g.yr.year; save(); hideModal(); render(); }
  if (m === 'rescue') answerRescue(t.dataset.how, t);
  if (m === 'ev'){ hideModal(); answerEvent(g, +t.dataset.i); }
  if (m === 'mom') answerMoment(+t.dataset.i);
  if (m === 'next'){ DB.pick = {biz:g.biz, level:g.level + 1}; save(); modalKind = null; showSetup(); }
  if (m === 'again'){ DB.pick = {biz:g.biz, level:g.level}; S().seed = g.seed; save(); hideModal(); startGame(); }
  if (m === 'new'){ modalKind = null; showSetup(); }
  if (m === 'diff'){ const order = ['easy', 'normal', 'hard']; S().diff = order[(order.indexOf(S().diff) + 1) % 3]; save(); modalKind = null; showSetup(); }
  if (m === 'lesson'){ const s = t.dataset.subj, from = modalKind; lessonBack = from; markRead(s); showModal('lesson', lessonHtml(s) + `<div class="row"><button class="btn primary" data-m="back-result">${from === 'result' ? 'Back to results' : 'Back'}</button></div>`); }
  if (m === 'back-result'){ modalKind = null; if (lessonBack === 'errres'){ hideModal(); render(); return; } ({mile:showMilestone, year:showYear})[lessonBack] ? ({mile:showMilestone, year:showYear})[lessonBack]() : showResult(); }
});

/* =========================================================
   3D world
   ========================================================= */
const canvas = $('#c');
let renderer, scene, camera, player, zoom = 1;
const obstacles = [], targets = [], npcs = [], customers = [], trees = [], crates = [];
const bldgs = [], people = [], props = [];  // everything a Blender model can replace
let bizSlot = null, rivalSlot = null, loc2Slot = null, bubble = null, bubbleText = '';
const keys = new Set(); let joy = {x:0, y:0};
// Bright blocky palette (see CLAUDE.md). Clothes and hair are what the game paints onto swap_ materials.
const SHIRTS = [0xE74C3C, 0x3A86FF, 0xF4C430, 0x9B59B6, 0x2ECC71, 0xFF6B5A, 0x7CC8FF, 0xFFFFFF];
const PANTS = [0x1F2430, 0x4A4F59, 0x3A86FF, 0x2C3E66, 0xFFF1D6];
const HAIRS = [0x3B2A20, 0x1F2430, 0xE8C05A, 0xC0392B, 0x8C5A2B];
const SKINS = [0xF1C9A5, 0xD9A066, 0x8D5B3C, 0xFFDDC1];
const C = {grass:0x5DBB4A, road:0x4A4F59, pave:0xD9D5CC, walk:0xD9D5CC, ink:0x1F2430, door:0x3A2E24, glass:0xBFE6FF, skin:SKINS};
const mat = c => new THREE.MeshLambertMaterial({color:c});

function textTexture(lines, opts = {}){
  const W = opts.w || 512, H = opts.h || 128, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = opts.bg || '#FBF8F2'; x.fillRect(0, 0, W, H);
  if (opts.border !== false){ x.strokeStyle = opts.fg || '#23201A'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6); }
  x.fillStyle = opts.fg || '#23201A'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const arr = Array.isArray(lines) ? lines : [lines], size = opts.size || 54;
  arr.forEach((l, i) => { x.font = `${i === 0 ? 700 : 600} ${i === 0 ? size : size*0.55}px Fredoka, Nunito, 'Arial Rounded MT Bold', sans-serif`; const y = H/2 + (i - (arr.length - 1)/2)*size*0.85;
    if (opts.bold && i === 0){ x.lineJoin = 'round'; x.lineWidth = Math.max(2, size*0.07); x.strokeStyle = x.fillStyle; x.strokeText(l, W/2, y, W - 24); } x.fillText(l, W/2, y, W - 24); });
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
}
function addBox(parent, w, h, d, color, x, y, z, cast = true){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; }
const ROT = {s:0, n:Math.PI, e:Math.PI/2, w:-Math.PI/2};
const winShared = {};
function winMat(c){ if (!winShared[c]){ winShared[c] = mat(c); WIN_MATS.push(winShared[c]); } return winShared[c]; }
function makeBuilding(o){
  const g = new THREE.Group(), w = o.w, d = o.d, h = o.h || 5;
  addBox(g, w, h, d, o.color, 0, h/2, 0);
  if (o.roof === 'gable'){ const r = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4), mat(o.roofColor)); r.rotation.y = Math.PI/4; r.scale.set(w*1.08, 2.4, d*1.08); r.position.y = h + 1.2; r.castShadow = true; g.add(r); }
  else addBox(g, w + 0.4, 0.35, d + 0.4, o.roofColor || 0x8A8172, 0, h + 0.17, 0);
  addBox(g, 1.6, 2.4, 0.12, C.door, 0, 1.2, d/2 + 0.06, false);
  if (w >= 6) for (const sx of [-1, 1]) for (let i = 0; i < Math.max(1, Math.floor((w - 3)/3)); i++) addBox(g, 1.1, 1.1, 0.1, o.window || C.glass, sx*(1.9 + i*2.2), Math.min(h - 1.3, 2.4), d/2 + 0.05, false).material = winMat(o.window || C.glass);
  if (h > 7) for (let y = 4.6; y < h - 1; y += 2.4) for (let x = -w/2 + 1.4; x < w/2 - 0.8; x += 2) addBox(g, 1.1, 1.3, 0.1, o.window || C.glass, x, y, d/2 + 0.05, false).material = winMat(o.window || C.glass);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 0.6, 6), 1.5), new THREE.MeshBasicMaterial({map:textTexture(o.sign, {bg:o.signBg || '#FBF8F2', fg:o.signFg || '#23201A'})}));
  sign.position.set(0, Math.min(h - 0.6, 3.6) + (h > 7 ? 0 : 0.2), d/2 + 0.08); g.add(sign); g.userData.sign = sign; if (o.noSign) sign.visible = false;
  if (o.awning){ const a = new THREE.Mesh(new THREE.BoxGeometry(w*0.8, 0.15, 1.4), mat(o.awning)); a.position.set(0, 2.75, d/2 + 0.7); a.rotation.x = 0.25; a.castShadow = true; g.add(a); }
  g.rotation.y = ROT[o.face]; g.position.set(o.x, 0, o.z); scene.add(g);
  const swap = o.face === 'e' || o.face === 'w', hw = (swap ? d : w)/2, hd = (swap ? w : d)/2;
  const box = {minX:o.x - hw, maxX:o.x + hw, minZ:o.z - hd, maxZ:o.z + hd, on:true}; obstacles.push(box);
  const v = new THREE.Vector3(0, 0, d/2 + 1.7).applyAxisAngle(new THREE.Vector3(0, 1, 0), ROT[o.face]);
  const slot = {group:g, box, door:{x:o.x + v.x, z:o.z + v.z}, face:o.face, roles:[].concat(o.role || []), variant:o.variant || 0, tint:o.tint || null, stand:g.children.filter(c => c !== sign), extras:[], signLines:[].concat(o.sign), noSign:!!o.noSign};
  bldgs.push(slot); dressBuilding(slot); return slot;
}
function makePerson(shirt, pants, skin, hair, role = 'townsperson', variant = 0){
  const g = new THREE.Group(), p = {};
  g.userData.look = {shirt, pants, skin, hair, roles: role === 'avatar' ? ['avatar', 'townsperson'] : ['townsperson', 'avatar'], variant};
  p.legL = addBox(g, 0.28, 0.8, 0.3, pants, -0.17, 0.4, 0); p.legR = addBox(g, 0.28, 0.8, 0.3, pants, 0.17, 0.4, 0);
  [p.legL, p.legR].forEach(l => { l.geometry.translate(0, -0.4, 0); l.position.y = 0.8; });
  addBox(g, 0.72, 0.8, 0.42, shirt, 0, 1.2, 0);
  p.armL = addBox(g, 0.22, 0.75, 0.24, shirt, -0.48, 1.2, 0); p.armR = addBox(g, 0.22, 0.75, 0.24, shirt, 0.48, 1.2, 0);
  [p.armL, p.armR].forEach(a => { a.geometry.translate(0, -0.33, 0); a.position.y = 1.55; });
  addBox(g, 0.5, 0.5, 0.5, skin, 0, 1.86, 0); addBox(g, 0.54, 0.16, 0.54, hair, 0, 2.16, 0);
  addBox(g, 0.08, 0.08, 0.02, C.ink, -0.11, 1.9, 0.26, false); addBox(g, 0.08, 0.08, 0.02, C.ink, 0.11, 1.9, 0.26, false);
  g.userData.p = p; scene.add(g); people.push(g); dressPerson(g); return g;
}
function animatePerson(g, t, moving){ const p = g.userData.p, s = moving ? Math.sin(t*10)*0.6 : 0; p.legL.rotation.x = s; p.legR.rotation.x = -s; p.armL.rotation.x = -s*0.8; p.armR.rotation.x = s*0.8; }
function makeTree(x, z, s = 1){
  const g = new THREE.Group(); addBox(g, 0.4*s, 1.6*s, 0.4*s, 0x6A4B32, 0, 0.8*s, 0);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4*s, 0), mat(0x5E8A44)); leaves.position.y = 2.6*s; leaves.castShadow = true; g.add(leaves);
  g.position.set(x, 0, z); scene.add(g); obstacles.push({minX:x - 0.4, maxX:x + 0.4, minZ:z - 0.4, maxZ:z + 0.4, on:true});
  const t = {group:g, s, stand:g.children.slice(), mats:[leaves.material], variant:trees.length}; trees.push(t); dressTree(t);
}
function makeSprite(text){ const s = new THREE.Sprite(new THREE.SpriteMaterial({map:textTexture(text, {w:640, h:150, size:34, bg:'#FBF8F2'}), depthTest:false})); s.scale.set(6.4, 1.5, 1); s.renderOrder = 10; scene.add(s); return s; }


/* Town grid: 10 x 10 cells of 10 m. Roads run along every third row and column
   (cells 0, 3, 6, 9); the 3 x 3 blocks between them hold the buildings, with the
   square in the middle. Roads use the Blender road tiles when they are loaded. */
const CELL = 10, GRID_X = 13, GRID_Z = 10, ROAD_IDX = [0, 3, 6, 9, 12], cellPos = i => -45 + i*CELL;   // columns 10-12: the east district
const CROSSWALKS = {'5,3':1, '4,6':1, '3,4':1, '6,5':1};   // "col,row" tiles beside the square
let roadGroup = null;
function buildRoads(){
  if (roadGroup) scene.remove(roadGroup);
  roadGroup = new THREE.Group(); scene.add(roadGroup);
  const tile = k => pickModel(['street:road-' + k], 0), useTiles = !!(tile('straight') && tile('intersection'));
  for (let c = 0; c < GRID_X; c++) for (let r = 0; r < GRID_Z; r++){
    const vc = ROAD_IDX.includes(c), hr = ROAD_IDX.includes(r); if (!vc && !hr) continue;
    const x = cellPos(c), z = cellPos(r), kind = vc && hr ? 'intersection' : CROSSWALKS[c + ',' + r] ? 'crosswalk' : 'straight';
    if (useTiles){
      const o = cloneModel(tile(kind) || tile('straight'), null); o.position.set(x, 0, z); o.rotation.y = kind !== 'intersection' && !vc ? Math.PI/2 : 0;
      o.traverse(q => { if (q.isMesh) q.castShadow = false; }); roadGroup.add(o);
    } else {
      const f = (w, d, col, ox, oz, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(col)); m.rotation.x = -Math.PI/2; m.position.set(x + ox, y, z + oz); m.receiveShadow = true; roadGroup.add(m); };
      if (kind === 'intersection') f(10, 10, C.road, 0, 0, 0.02);
      else if (vc){ f(6, 10, C.road, 0, 0, 0.02); f(2, 10, C.walk, -4, 0, 0.03); f(2, 10, C.walk, 4, 0, 0.03); }
      else { f(10, 6, C.road, 0, 0, 0.02); f(10, 2, C.walk, 0, -4, 0.03); f(10, 2, C.walk, 0, 4, 0.03); }
    } }
}

function initWorld(){
  renderer = new THREE.WebGLRenderer({canvas, antialias:true});
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const big = innerWidth > 700; renderer.shadowMap.enabled = big; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  const sky = getComputedStyle(document.documentElement).getPropertyValue('--sky').trim() || '#CFDCE0';
  scene.background = new THREE.Color(sky); scene.fog = new THREE.Fog(sky, 60, 150);
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
  townHemi = new THREE.HemisphereLight(0xFFFFFF, 0xA9C98A, 0.58); scene.add(townHemi);
  const sun = townSun = new THREE.DirectionalLight(0xFFF6E5, 0.5); sun.position.set(-30, 50, 25); sun.castShadow = big;
  Object.assign(sun.shadow.camera, {left:-60, right:60, top:60, bottom:-60}); sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat(C.grass)); ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
  buildSkyline();
  const flat = (w, d, color, x, z, y = 0.02) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color)); m.rotation.x = -Math.PI/2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); };
  buildRoads();
  flat(20, 20, C.pave, 0, 0, 0.03);   // the square
  // Kiosk (newspaper stand)
  const kiosk = makeBuilding({x:0, z:-2, w:3, d:2.4, h:2.8, color:0x2F5D3A, roofColor:0x23201A, face:'s', sign:'The Ledger', window:0xF2EDE3, role:'kiosk'});
  targets.push({id:'news', name:'the newspaper stand', door:kiosk.door, r:2.8});
  // Bank, Business School (the 'library' model role), investors
  const bank = makeBuilding({x:-25, z:0, w:9, d:8, h:6, color:0xCFC6B5, roofColor:0x8A8172, face:'e', sign:'Bank', role:'bank'});
  for (const dz of [-2.6, -1, 1, 2.6]){ const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 5, 10), mat(0xEDE6D8)); col.position.set(-20.1, 2.5, dz); col.castShadow = true; scene.add(col); bank.extras.push(col); }
  if (bank.dressed) bank.extras.forEach(c => c.visible = false);
  targets.push({id:'bank', name:'the bank', door:bank.door, r:3});
  const lib = makeBuilding({x:-30, z:25, w:9, d:8, h:5.5, color:0xB8A27A, roofColor:0x6A4B32, roof:'gable', face:'n', sign:'School', role:'library'});
  targets.push({id:'library', name:'the Business School', door:lib.door, r:3});
  const inv = makeBuilding({x:0, z:24.5, w:7, d:7, h:16, color:0x6F7C83, roofColor:0x4A555C, face:'n', sign:'Investors', signBg:'#23201A', signFg:'#EDE6D8', role:'investors'});
  targets.push({id:'investor', name:'the investors’ tower', door:inv.door, r:3});
  // Houses and trees
  [[-36, -26, 0xFFF1D6, 0xE74C3C], [-24, -26, 0xBFE6FF, 0x3A86FF], [25, 26, 0xFFE8A3, 0x9B59B6], [35, 26, 0xD9F2D0, 0xFF6B5A]].forEach(([x, z, c, r], i) =>
    makeBuilding({x, z, w:6, d:6, h:4, color:c, roofColor:r, roof:'gable', face: z > 0 ? 'n' : 's', sign:['Home','Flats','Home','Workshop'][i], role:'house', variant:i}));   // the model keeps its own Blender colours
  makeFillers(); makeMarket();
  [[-8, -8], [8, -8], [-8, 8], [8, 8], [-30, -26], [30, 26], [-25, -8], [-25, 8], [25, -8], [25, 8], [-7.5, 24], [7.5, 24], [21.8, -24], [-22, 24], [-38, 24], [-8, -24], [8, -24]]
    .forEach(([x, z], i) => makeTree(x, z, i < 4 ? 0.8 : 1 + (i % 3)*0.15));
  for (let i = 0; i < 6; i++){ const b = addBox(scene, 2, 0.45, 0.6, 0x6A4B32, i < 3 ? -5 : 5, 0.45, -6 + (i % 3)*6); addProp(b, 'bench', 0.45, i); obstacles.push({minX:b.position.x - 1, maxX:b.position.x + 1, minZ:b.position.z - 0.3, maxZ:b.position.z + 0.3, on:true}); }
  // Player
  player = makePerson(0x3A86FF, 0x1F2430, C.skin[0], 0x3B2A20, 'avatar'); player.position.set(0, 0, 6);
  // Pedestrians
  const shirts = SHIRTS;
  makeWalkers(18); makeLoiterers(); makeTraffic();
  for (let i = 0; i < 16; i++){ const n = makePerson(shirts[(i + 3) % shirts.length], PANTS[(i + 2) % PANTS.length], C.skin[(i + 1) % 4], HAIRS[(i + 3) % HAIRS.length], 'townsperson', i + 12); n.visible = false; customers.push(n); }
  for (let i = 0; i < 30; i++){ const b = addBox(scene, 0.8, 0.6, 0.8, 0xB58B55, 0, 0.3, 0); b.visible = false; crates.push(b); addProp(b, 'crate', 0.3, i); }
  bubble = makeSprite('…'); bubble.visible = false;
  camPos = new THREE.Vector3(0, 14, 20);
  window.addEventListener('resize', resize); resize();
}
function resize(){ updateHud(); const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.fov = w < 700 ? 62 : 50; camera.updateProjectionMatrix(); }

/* Business buildings */
const BIZ_LOOK = {
  cafe:{color:0xE3CDA9, roofColor:0xA6532E, roof:'gable', awning:0xA6532E, sign:['Café', 'Coffee and pastries']},
  saas:{color:0xB7C7C4, roofColor:0x2E6A63, sign:['Software Co.', 'Head office'], window:0x9FC3C9, h:7},
  shop:{color:0xD2BF94, roofColor:0x87661C, roof:'gable', sign:['Backpacks', 'Online store warehouse']},
  agency:{color:0xD5C4CF, roofColor:0x6A4A62, sign:['Design Studio', 'Agency']},
  idea:{color:0xD8D0BE, roofColor:0x2F5D3A, sign:['My business']},
};
function clearSlot(slot){ if (!slot) return; scene.remove(slot.group); slot.box.on = false; const i = bldgs.indexOf(slot); if (i >= 0) bldgs.splice(i, 1); }
function rebuildBusiness(){
  if (!scene) return;
  [bizSlot, rivalSlot, loc2Slot].forEach(clearSlot); bizSlot = rivalSlot = loc2Slot = null;
  for (let i = targets.length - 1; i >= 0; i--) if (['desk','rival','loc2'].includes(targets[i].id)) targets.splice(i, 1);
  const g = DB.game, look = g ? BIZ_LOOK[g.biz] : {color:0xDAD2C2, roofColor:0x8A8172, sign:['For rent', 'Start a business in Menu']};
  const sign = g && g.biz === 'idea' ? [g.idea.name.slice(0, 22), 'My business'] : isTy(g) ? [g.name.slice(0, 22), look.sign[1] || ''] : look.sign;
  bizSlot = makeBuilding(Object.assign({x:0, z:-26, w:11, d:9, h:look.h || 5.5, face:'s'}, look, {sign, role: g ? 'business:' + g.biz : 'business:empty'}));
  targets.push({id:'desk', name: g ? bizName() : 'the empty shop', door:bizSlot.door, r:3.2});
  if (g){ const rl = Object.assign({}, look, {color:0xC8B8A6, roofColor:0x6B6355, awning:look.awning ? 0x6B6355 : undefined, sign:[RIVAL_NAME[g.biz], 'Your rival']});
    rivalSlot = makeBuilding(Object.assign({x:25, z:0, w:9, d:8, h:5}, rl, {face:'w', role:['rival:' + g.biz, 'business:' + g.biz], tint:{wall:0xC8B8A6, roof:0x6B6355}})); rivalSlot.group.visible = false; rivalSlot.box.on = false;
    targets.push({id:'rival', name:RIVAL_NAME[g.biz], door:rivalSlot.door, r:3, rival:true});
    const l2 = {cafe:['Café', 'Second location'], saas:['Sales Office', 'Enterprise team'], shop:['Warehouse 2', 'New product line'], agency:['Design Studio', 'Second studio'], idea:['My business', 'Second site']}[g.biz];
    loc2Slot = makeBuilding(Object.assign({}, look, {x:30, z:-26, w:9, d:8, h:5, face:'s', sign:l2, role:'business:' + g.biz})); loc2Slot.group.visible = false; loc2Slot.box.on = false;
    targets.push({id:'loc2', name:l2.join(' · '), door:loc2Slot.door, r:3, loc2:true}); }
  syncWorld();
}
function syncWorld(){
  if (!scene) return;
  syncCity4();
  const g = DB.game, F = g ? FEAT(g.level) : null;
  const rivalOn = !!(g && F.rival && g.month >= (g.st.rivalAt || 99));
  if (rivalSlot){ rivalSlot.group.visible = rivalOn; rivalSlot.box.on = rivalOn; }
  const exp = !!(g && g.st && g.st.expanded);
  if (loc2Slot){ loc2Slot.group.visible = exp; loc2Slot.box.on = exp; }
  // Customers queue
  const per = {cafe:1800, saas:1500, shop:1400, agency:2600, idea:1500};
  const n = g && g.last ? clamp(Math.round(g.last.rev/(per[g.biz] || 1500)), 0, 16) : 0;
  customers.forEach((c, i) => { c.visible = i < n; if (bizSlot){ c.position.set(bizSlot.door.x + 2.6 + (i % 6)*1.3, 0, bizSlot.door.z - 0.6 + Math.floor(i/6)*1.4); c.rotation.y = -Math.PI/2; } });
  // Crates for stock (online store)
  const units = g && g.biz === 'shop' ? (g.st.inv || 0) + (g.st.pipe || 0) : 0, nc = clamp(Math.round(units/40), 0, 30);
  crates.forEach((b, i) => { b.visible = i < nc; if (bizSlot){ b.position.set(bizSlot.door.x - 3 - (i % 4)*0.9, 0.3 + Math.floor(i/12)*0.6, bizSlot.door.z - 1.2 - (Math.floor(i/4) % 3)*0.9); } });
  // Seasons
  const moy = g ? g.month % 12 : 4, col = !g || !F.season ? 0x5DBB4A : [0xE8F1F2, 0xE8F1F2, 0x8EDB5E, 0x8EDB5E, 0x6CCB4F, 0x5DBB4A, 0x5DBB4A, 0x58B043, 0xF4C430, 0xF39C12, 0xE74C3C, 0xE8F1F2][moy];
  trees.forEach(t => { t.season = col; t.mats.forEach(m => m.color.setHex(col)); });
  for (let i = targets.length - 1; i >= 0; i--) if (targets[i].talk) targets.splice(i, 1);
  if (g && customers[0] && customers[0].visible) targets.push({talk:true, name:'a customer', verb:'Ask a customer', door:{x:customers[0].position.x, z:customers[0].position.z}, r:1.7});
  setWeather(weatherFor(g));
  syncInterior();
  bubbleText = g && g.last && g.last.voices && g.last.voices.length && g.heard !== g.month ? 'Ask me about last month' : '';
  if (bubbleText && bubble.userData.text !== bubbleText){ bubble.material.map.dispose(); bubble.material.map = textTexture(['“' + bubbleText + '”'], {w:900, h:150, size:40}); bubble.material.needsUpdate = true; bubble.scale.set(9, 1.5, 1); bubble.userData.text = bubbleText; }
}

/* Input */
addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if ((modalKind === 'setup' || modalKind === 'start' || modalKind === 'newco') && DB.game && DB.game.status === 'playing'){ hideModal(); } else if (panel) closePanel(); return; }
  const busy = panel || modalKind; const tag = (e.target.tagName || '').toLowerCase(); if (busy || tag === 'input' || tag === 'select' || tag === 'textarea') return;
  const k = e.key.toLowerCase();
  if (k === ' ' && DB.game && DB.game.status === 'playing'){ e.preventDefault(); doRun(); return; }
  if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','z','c'].includes(k)){ keys.add(k); e.preventDefault(); }
  if (k === 'x' && !inside){ camYaw = player.rotation.y + Math.PI; camManual = -9; }
  if ((k === 'e' || k === 'enter') && nearTarget) interact();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
/* Dynamic camera: drag to turn around the player and tilt; it eases in behind you while you walk. */
let camYaw = 0, camPitch = 0.72, camManual = -9, camLook = null, camBoost = 1;
const drag = new Map();
canvas.addEventListener('pointerdown', e => { if (panel || modalKind) return; drag.set(e.pointerId, {x:e.clientX, y:e.clientY, sx:e.clientX, sy:e.clientY, t:performance.now()}); try { canvas.setPointerCapture(e.pointerId); } catch(_){} });
canvas.addEventListener('pointermove', e => { const d = drag.get(e.pointerId); if (!d || drag.size > 1 || inside) return;
  camYaw -= (e.clientX - d.x)*0.006; camPitch = clamp(camPitch + (e.clientY - d.y)*0.004, 0.32, 1.25); d.x = e.clientX; d.y = e.clientY; camManual = T; });
const endDrag = e => drag.delete(e.pointerId);
canvas.addEventListener('pointerup', e => { const d = drag.get(e.pointerId); endDrag(e);
  if (d && drag.size === 0 && inside && iKind === 'market' && !panel && !modalKind && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 10 && performance.now() - d.t < 500) tapShelf(e.clientX, e.clientY); }); canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { zoom = clamp(zoom + Math.sign(e.deltaY)*0.08, 0.55, 1.6); e.preventDefault(); }, {passive:false});
const joyEl = $('#joy'), knob = $('#knob'); let joyId = null;
joyEl.addEventListener('pointerdown', e => { joyId = e.pointerId; joyEl.setPointerCapture(joyId); moveJoy(e); });
joyEl.addEventListener('pointermove', e => { if (e.pointerId === joyId) moveJoy(e); });
const endJoy = e => { if (e.pointerId !== joyId) return; joyId = null; joy = {x:0, y:0}; knob.style.transform = ''; };
joyEl.addEventListener('pointerup', endJoy); joyEl.addEventListener('pointercancel', endJoy);
function moveJoy(e){ const r = joyEl.getBoundingClientRect(), dx = e.clientX - (r.left + r.width/2), dy = e.clientY - (r.top + r.height/2), m = Math.min(1, Math.hypot(dx, dy)/50), a = Math.atan2(dy, dx);
  joy = {x:Math.cos(a)*m, y:Math.sin(a)*m}; knob.style.transform = `translate(${joy.x*34}px, ${joy.y*34}px)`; }
let pinch = null;
canvas.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }, {passive:true});
canvas.addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch){ const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); zoom = clamp(zoom*pinch/d, 0.55, 1.6); pinch = d; } }, {passive:true});

let nearTarget = null;
function interact(){ const t = nearTarget; if (!t) return;
  if (t.errand) return errandAct(t);
  if (t.shop === 'bay') return showShelf(t.n);
  if (t.shop === 'till') return showCheckout(t.lane);
  if (t.id === 'market') return enterMarket();
  if (t.exit) return exitInterior();
  if (t.talk) return talk();
  if (t.station) return openStation(t.station);
  if (t.rival) return openPanel('rival');
  if (t.loc2) return openPanel('desk');
  if (t.id === 'desk' && interiorModel()) return enterInterior();
  openPanel(t.id); }
$('#bAct').onclick = interact;
/* The action button: its words, and at a supermarket shelf a picture of the product. */
function setPrompt(t){
  $('#bTxt').textContent = t.verb || (t.rival ? 'Look at ' + t.name : 'Enter ' + t.name);
  const im = $('#bImg'), src = t.img ? productThumb(t.img.model, t.img.col) : '';
  im.hidden = !src; if (!src) return;
  im.src = src; im.classList.toggle('out', t.img.out);
  im.classList.remove('pop'); void im.offsetWidth; im.classList.add('pop');   // replay the pop for each new shelf
}
/* A small picture of a product, drawn once from its 3D model in its brand colour (a coloured pack if there is no model). */
const thumbs = {};
let thumbRig = null;
function productThumb(model, col){
  const key = model + ':' + col; if (thumbs[key]) return thumbs[key];
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d');
  const pm = pickModel(['product:' + model], 0);
  if (!pm || !renderer){
    cx.fillStyle = '#' + col.toString(16).padStart(6, '0'); cx.strokeStyle = '#1F2430'; cx.lineWidth = 8;
    cx.beginPath(); cx.roundRect ? cx.roundRect(30, 18, 68, 92, 12) : cx.rect(30, 18, 68, 92); cx.fill(); cx.stroke();
    return (thumbs[key] = cv.toDataURL());
  }
  if (!thumbRig){ const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xFFFFFF, 0xB0B6C4, 0.9));
    const d = new THREE.DirectionalLight(0xFFFFFF, 0.75); d.position.set(2, 3, 4); sc.add(d);
    thumbRig = {sc, cam:new THREE.PerspectiveCamera(30, 1, 0.01, 50), rt:new THREE.WebGLRenderTarget(S, S), px:new Uint8Array(S*S*4)}; }
  const {sc, cam, rt, px} = thumbRig, o = cloneModel(pm, {paint:col}); sc.add(o);
  const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()), r = Math.max(sz.x, sz.y, sz.z)*0.62;
  const dist = r/Math.tan(THREE.MathUtils.degToRad(15))*1.05; cam.position.set(c.x + dist*0.42, c.y + dist*0.3, c.z + dist*0.86); cam.lookAt(c);
  const oldC = renderer.getClearColor(new THREE.Color()), oldA = renderer.getClearAlpha(), oldT = renderer.getRenderTarget();
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(sc, cam);
  renderer.readRenderTargetPixels(rt, 0, 0, S, S, px); renderer.setRenderTarget(oldT); renderer.setClearColor(oldC, oldA); sc.remove(o);
  const img = cx.createImageData(S, S);
  for (let y = 0; y < S; y++) img.data.set(px.subarray((S - 1 - y)*S*4, (S - y)*S*4), y*S*4);   // the GPU's rows run bottom-up
  cx.putImageData(img, 0, 0);
  return (thumbs[key] = cv.toDataURL());
}
function collide(p){
  for (const b of obstacles){ if (!b.on) continue; const cx = clamp(p.x, b.minX, b.maxX), cz = clamp(p.z, b.minZ, b.maxZ), dx = p.x - cx, dz = p.z - cz, d2 = dx*dx + dz*dz, r = 0.45;
    if (d2 < r*r){ if (d2 > 1e-6){ const d = Math.sqrt(d2); p.x = cx + dx/d*r; p.z = cz + dz/d*r; } else { const opts = [[b.minX - r, p.z], [b.maxX + r, p.z], [p.x, b.minZ - r], [p.x, b.maxZ + r]]; opts.sort((a, c) => Math.hypot(a[0]-p.x, a[1]-p.z) - Math.hypot(c[0]-p.x, c[1]-p.z)); p.x = opts[0][0]; p.z = opts[0][1]; } } }
  p.x = clamp(p.x, -48, 78); p.z = clamp(p.z, -48, 48);
}
let camPos = null;
let last = performance.now(), T = 0;
function frame(now){
  const dt = Math.min(0.05, (now - last)/1000); last = now; T += dt;
  const busy = !!(panel || modalKind);
  let mx = 0, mz = 0;
  if (!busy){ if (keys.has('w') || keys.has('arrowup')) mz -= 1; if (keys.has('s') || keys.has('arrowdown')) mz += 1; if (keys.has('a') || keys.has('arrowleft')) mx -= 1; if (keys.has('d') || keys.has('arrowright')) mx += 1; mx += joy.x; mz += joy.y; }
  const m = Math.hypot(mx, mz), moving = m > 0.1;
  if (!inside && !busy){ if (keys.has('z')){ camYaw += 1.8*dt; camManual = T; } if (keys.has('c')){ camYaw -= 1.8*dt; camManual = T; } }
  let wx = mx, wz = mz;
  if (!inside){ const cy = Math.cos(camYaw), sy = Math.sin(camYaw); wx = mx*cy + mz*sy; wz = -mx*sy + mz*cy; }   // W walks away from the camera
  if (moving){ const sp = (pushing ? 5.2 : 7)*Math.min(1, m)/m; const p = player.position; p.x += wx*sp*dt; p.z += wz*sp*dt; if (inside) collideIn(p); else collide(p); player.rotation.y = Math.atan2(wx, wz);
    if (!inside && T - camManual > 2.5){ let diff = (player.rotation.y + Math.PI) - camYaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (Math.abs(diff) < 0.9) camYaw += diff*(1 - Math.exp(-dt*0.9)); } }
  animatePerson(player, T, moving);
  // pedestrians
  liveTick(dt); autoTick(dt); samTick(dt);
  updateWalkers(dt); updateSky(dt); if (!inside){ updateWeather(dt); updateTraffic(dt); updateCompanions(dt); }
  customers.forEach((c, i) => { if (c.visible) c.position.y = Math.abs(Math.sin(T*2 + i))*0.05; });
  if (inside) iPeople.forEach(g => { if (!g.userData.seated) g.position.y = Math.abs(Math.sin(T*1.6 + g.userData.t))*0.03; });
  // camera
  const p = player.position;
  if (inside){ const cz = (iBounds.minZ + iBounds.maxZ)/2, span = Math.max(iBounds.maxX - iBounds.minX, (iBounds.maxZ - iBounds.minZ)*1.4)*(iKind === 'market' ? 0.72 : 1);
    const kx = iKind === 'market' ? 0.8 : 0.35;   // in the supermarket the camera follows you along the aisles
    if (iKind === 'market' && camera.aspect < 0.9){   // tall phone screen: a close follow camera, you a little below the middle
      const h = 9*zoom; camPos.lerp(new THREE.Vector3(p.x, h + 2, p.z + h*0.75 + 1), 1 - Math.pow(0.001, dt)); camera.position.copy(camPos); camera.lookAt(p.x, 0.6, p.z - 2.2); }
    else { camPos.lerp(new THREE.Vector3(p.x*kx, span*0.62*zoom + 2, iBounds.maxZ + span*0.5*zoom + 2), 1 - Math.pow(0.001, dt)); camera.position.copy(camPos); camera.lookAt(p.x*kx, 0.6, cz + (p.z - cz)*0.3); } }
  else {
    const near = nearTarget && !nearTarget.exit; camBoost += ((near ? 0.82 : 1) - camBoost)*(1 - Math.exp(-dt*2));
    if (near && T - camManual > 2.5){ const sl = bldgs.find(s => s.door === nearTarget.door);   // swing round to face the building's front
      if (sl){ let diff = ROT[sl.face] - camYaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); camYaw += diff*(1 - Math.exp(-dt*1.6)); } }
    const dist = 19.8*zoom*camBoost, hz = dist*Math.cos(camPitch), fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
    const ahead = moving ? 2.2 : 0, want = new THREE.Vector3(p.x - fwdX*hz, dist*Math.sin(camPitch) + 1, p.z - fwdZ*hz);
    camPos.lerp(want, 1 - Math.pow(0.002, dt));
    const look = new THREE.Vector3(p.x + fwdX*(1.5 + ahead) + (moving ? (wx/m)*1.2 : 0), 1.2, p.z + fwdZ*(1.5 + ahead) + (moving ? (wz/m)*1.2 : 0));
    if (!camLook) camLook = look.clone(); camLook.lerp(look, 1 - Math.pow(0.02, dt));
    camera.position.copy(camPos); camera.lookAt(camLook); }
  // nearest building
  let best = null, bd = 1e9;
  for (const t of (inside ? inTargets : targets)){ if (t.shop === 'bay') continue; if (!inside && (t.rival && !(rivalSlot && rivalSlot.group.visible)) || (t.loc2 && !(loc2Slot && loc2Slot.group.visible))) continue; const d = Math.hypot(t.door.x - p.x, t.door.z - p.z); if (d < t.r && d < bd){ best = t; bd = d; } }
  if (inside && iKind === 'market' && !best) best = pickBay(p, nearTarget && nearTarget.shop === 'bay' ? nearTarget : null);
  if (bayHi){ const on = inside && iKind === 'market' && best && best.shop === 'bay'; bayHi.visible = !!on;
    if (on){ bayHi.position.copy(best.p).addScaledVector(best.fwd, 0.32); bayHi.position.y = best.p.y; bayHi.rotation.set(0, Math.atan2(best.fwd.x, best.fwd.z), 0); } }
  if (bayHi && bayHi.visible){ const ar = bayHi.getObjectByName('arrow'); ar.position.y = 2.75 + Math.sin(T*5)*0.1; ar.rotation.y += dt*3; }
  bayTags.forEach(tg => { if (tg.visible){ tg.position.y = tg.userData.y + Math.sin(T*3)*0.08; tg.rotation.y += dt*2; } });
  if (best !== nearTarget){ nearTarget = best; const pr = $('#prompt'); pr.hidden = !best || busy; if (best) setPrompt(best); }
  else $('#prompt').hidden = !best || busy;
  // speech bubble near your business
  if (bubble && bizSlot && inside) bubble.visible = false;
  else if (bubble && bizSlot){ const near = bubbleText && customers[0].visible && Math.hypot(bizSlot.door.x - p.x, bizSlot.door.z - p.z) < 14; bubble.visible = !!near; if (near) bubble.position.set(customers[0].position.x + 1.5, 3.4, customers[0].position.z); }
  if (!inside) fadeBlockers(p);
  renderer.render(inside && iScene ? iScene : scene, camera);
  requestAnimationFrame(frame);
}


/* =========================================================
   Blender models: world/models/manifest.json lists .glb files exported
   with tools/blender/runway_town_exporter.py. Each model replaces a
   code-built stand-in by role. Anything missing keeps its stand-in.
   ========================================================= */
const MODELS = {};          // role -> [model info]; several files for one role make variants
const baseName = n => (n || '').replace(/\.?\d{3}$/, '');
const isCol = o => /^COL_/.test(o.name || '');
function pickModel(roles, variant){ for (const r of roles){ const a = MODELS[r]; if (a && a.length) return a[(variant || 0) % a.length]; } return null; }
function convertMaterials(root){
  // glTF colours are linear; this scene draws hex colours as-is, so convert back and use the town's cheaper materials.
  const cache = new Map();
  const conv = m => { if (!m) return m; if (cache.has(m)) return cache.get(m);
    const p = {color: m.color ? m.color.clone().convertLinearToSRGB() : new THREE.Color(0xffffff), map: m.map || null, transparent: !!m.transparent, opacity: m.opacity, side: m.side, vertexColors: !!m.vertexColors};
    if (p.map) p.map.encoding = THREE.LinearEncoding;
    const glossy = typeof m.roughness === 'number' && m.roughness < 0.6;
    const n = glossy ? new THREE.MeshPhongMaterial(Object.assign(p, {shininess: 12 + (1 - m.roughness)*60, specular: 0x2B2B2B})) : new THREE.MeshLambertMaterial(p);
    n.name = m.name || ''; const k = /^swap_(\w+)/.exec(n.name); n.userData.swap = k ? k[1] : null;
    if (/^pal_(glass|glow)/.test(n.name)) nightMats.add(n);
    cache.set(m, n); return n; };
  root.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
}
function analyse(root, file, role){
  convertMaterials(root); root.updateMatrixWorld(true);
  const info = {root, file, role, box: new THREE.Box3(), col: null, markers: {}, parts: {}, boards: {}};
  root.traverse(o => {
    const n = baseName(o.name);
    if (isCol(o) && o.isMesh){ o.geometry.computeBoundingBox(); info.col = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); return; }
    if (o.isMesh){ o.geometry.computeBoundingBox(); info.box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); }
    if ((['sign_board', 'menu_board', 'pinboard', 'ad_board'].includes(n) || /^board_aisle_\d+$/.test(n)) && o.isMesh && !info.boards[n]){ const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); info.boards[n] = {box:bb, color:[].concat(o.material)[0].color.getHex()}; }
    if (['door', 'sign', 'counter', 'queue_start', 'stock_spot', 'seat_1', 'seat_2', 'trolley_spot'].includes(n) && !info.markers[n]) info.markers[n] = o.getWorldPosition(new THREE.Vector3());
    if (['head', 'body', 'arm_L', 'arm_R', 'leg_L', 'leg_R'].includes(n)) info.parts[n] = true;
  });
  if (info.box.isEmpty()) info.box.set(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5));
  return info;
}
function cloneModel(m, tint){
  const c = m.root.clone(true);
  c.traverse(o => { if (isCol(o)) o.visible = false;
    if (o.isMesh && tint){ const sw = mm => { const k = mm && mm.userData.swap; if (!k || tint[k] === undefined) return mm; const n = mm.clone(); n.color.setHex(tint[k]); n.userData.swap = k; return n; };
      o.material = Array.isArray(o.material) ? o.material.map(sw) : sw(o.material); } });
  return c;
}
function dressBuilding(slot){
  const m = pickModel(slot.roles, slot.variant); if (!m || slot.dressed === m) return;
  if (slot.model) slot.group.remove(slot.model);
  slot.stand.concat(slot.extras).forEach(o => o.visible = false);
  slot.model = cloneModel(m, slot.tint); slot.group.add(slot.model); slot.dressed = m;
  const sign = slot.group.userData.sign, sp = m.markers.sign;
  if (sp) sign.position.set(sp.x, sp.y, sp.z + 0.03); else sign.position.set(0, Math.min(m.box.max.y - 0.8, 3.6), m.box.max.z + 0.06);
  sign.visible = !m.boards.sign_board && !!sp && !slot.noSign;   // no board and no sign marker (houses): no name sign
  const bk = /^business:(\w+)/.exec(slot.roles[0] || '');
  if (m.boards.sign_board) paintBoard(slot.model, m.boards.sign_board, slot.signFor ? slot.signFor(m) : slot.signLines, null, bk && SIGN_INK[bk[1]] ? {fg:SIGN_INK[bk[1]]} : null);
  slot.group.updateMatrixWorld(true);
  const wb = (m.col || m.box).clone().applyMatrix4(slot.group.matrixWorld);
  Object.assign(slot.box, {minX: wb.min.x, maxX: wb.max.x, minZ: wb.min.z, maxZ: wb.max.z});
  const dl = m.markers.door ? m.markers.door.clone().add(new THREE.Vector3(0, 0, 1.2)) : new THREE.Vector3(0, 0, m.box.max.z + 1.7);
  dl.y = 0; const dw = slot.group.localToWorld(dl); slot.door.x = dw.x; slot.door.z = dw.z;
}
function dressPerson(g){
  const L = g.userData.look, m = pickModel(L.roles, L.variant); if (!m || L.dressed === m) return;
  g.children.slice().forEach(ch => g.remove(ch));
  const obj = cloneModel(m, {shirt: L.shirt, pants: L.pants, skin: L.skin, hair: L.hair}); g.add(obj); L.dressed = m;
  const f = n => obj.getObjectByName(n) || new THREE.Object3D();
  g.userData.p = {legL: f('leg_L'), legR: f('leg_R'), armL: f('arm_L'), armR: f('arm_R')};
}
function dressTree(t){
  const m = pickModel(['tree'], t.variant); if (!m || t.dressed === m) return;
  if (t.model) t.group.remove(t.model);
  t.stand.forEach(o => o.visible = false);
  t.model = cloneModel(m, {leaves: t.season !== undefined ? t.season : 0x5E8A44}); t.model.scale.setScalar(t.s); t.group.add(t.model); t.dressed = m;
  t.mats = []; t.model.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(mm => { if (mm.userData.swap === 'leaves' && !t.mats.includes(mm)) t.mats.push(mm); }); });
}
function addProp(mesh, role, lift, variant){ const pr = {mesh, role, lift, variant}; props.push(pr); dressProp(pr); }
function dressProp(pr){
  const m = pickModel([pr.role], pr.variant); if (!m || pr.dressed === m) return;
  if (pr.model) pr.mesh.remove(pr.model);
  pr.mesh.material.visible = false; pr.mesh.castShadow = false;
  pr.model = cloneModel(m, null); pr.model.position.y = -pr.lift; pr.mesh.add(pr.model); pr.dressed = m;
}
function applyModels(){ if (!scene) return; sortModels(); bldgs.forEach(dressBuilding); people.forEach(dressPerson); trees.forEach(dressTree); props.forEach(dressProp); placeStreet(); placeCity4(); dressCars(); dressExtras(); syncWorld(); }
function modelCount(){ return Object.values(MODELS).reduce((n, a) => n + a.length, 0); }
function modelSummary(){
  const n = modelCount(); if (!n) return 'The town uses code-built stand-ins; no Blender models are loaded.';
  return `${n} Blender model${n === 1 ? '' : 's'} in use: ${Object.keys(MODELS).filter(r => MODELS[r].length).join(', ')}.`;
}
function addModel(role, gltf, file, replace){
  const info = analyse(gltf.scene, file, role);
  if (replace || !MODELS[role]) MODELS[role] = [];
  MODELS[role].push(info);
  const fam = /^(filler|vehicle):/.exec(role); if (fam){ MODELS[fam[1]] = (MODELS[fam[1]] || []).filter(x => x.role !== role).concat(MODELS[role]); }
  return info;
}
function roleFromName(name){
  const n = name.toLowerCase().replace(/\.(glb|gltf)$/, '');
  let k = /^(?:business-)?(cafe|saas|shop|agency|idea)(?:-exterior)?$/.exec(n); if (k) return 'business:' + k[1];
  k = /^rival-(cafe|saas|shop|agency|idea)/.exec(n); if (k) return 'rival:' + k[1];
  k = /^(avatar|townsperson|tree|bench|crate|house|kiosk|bank|library|investors)\b/.exec(n); return k ? k[1] : null;
}
function loadModels(){
  if (typeof THREE.GLTFLoader !== 'function') return;
  const loader = new THREE.GLTFLoader();
  fetch('models/manifest.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).then(man => {
    if (!man || !Array.isArray(man.models)) return;
    return Promise.all(man.models.map(e => new Promise(done => loader.load('models/' + e.file, gl => {
      try { const role = e.role || gl.scene.userData.rt_role || roleFromName(e.file.split('/').pop()); if (role) addModel(role, gl, e.file, false); }
      catch(err){ console.warn('Start a Business: could not use model', e.file, err); }
      done(); }, undefined, () => { console.warn('Start a Business: could not load model', e.file); done(); }))));
  }).then(() => { if (modelCount()) applyModels(); }).catch(() => {});
}
// Drop a .glb from Blender onto the town to try it (kept until reload).
const dropHint = document.createElement('div'); dropHint.className = 'drophint'; dropHint.hidden = true;
dropHint.innerHTML = '<div><b>Drop a .glb to try it in the town</b><span>Exported from Blender with the Runway add-on</span></div>'; document.body.appendChild(dropHint);
const hasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
addEventListener('dragover', e => { if (!hasFiles(e) || !scene) return; e.preventDefault(); dropHint.hidden = false; });
addEventListener('dragleave', e => { if (!e.relatedTarget) dropHint.hidden = true; });
addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); dropHint.hidden = true; if (!scene || typeof THREE.GLTFLoader !== 'function') return toast('3D models need WebGL and the glTF loader');
  Array.from(e.dataTransfer.files).forEach(f => tryModelFile(f)); });
function tryModelFile(f){
  if (!/\.glb$/i.test(f.name)){ toast(f.name + ' is not a .glb file'); return Promise.resolve(null); }
  return f.arrayBuffer().then(buf => new Promise(res => new THREE.GLTFLoader().parse(buf, '', gl => {
    const role = gl.scene.userData.rt_role || roleFromName(f.name);
    if (!role){ toast('Unknown role for ' + f.name + '. Export it with the Runway add-on.'); return res(null); }
    if (/^interior:/.test(role)){ toast('Interiors are not shown in the town yet'); return res(null); }
    addModel(role, gl, f.name, true); applyModels(); toast(f.name + ' now shows as ' + role); res(role);
  }, () => { toast('Could not read ' + f.name); res(null); })));
}


/* =========================================================
   Interiors: walk into your business. The room is a Blender model; furniture,
   staff and customers fill its numbered slots to match this month's numbers.
   Green rings mark stations that open your decisions.
   ========================================================= */
let inside = false, iScene = null, iRoom = null, iDyn = null, iModel = null, iLevel = 0, iBounds = null, iTip = false;
const iObstacles = [], inTargets = [], iPeople = [];
const STATION_VERB = {price:'Set prices', staff:'Staff and hiring', stock:'Stock and suppliers', marketing:'Marketing', clients:'Meet clients', desk:'Your desk'};
const MARK_RE = /^(door|queue_start|stock_spot|returns_spot|client_seat|trolley_spot|(?:seat|table|staff|desk|shelf|bench|rack|support|equip|stock|checkout|selfcheck|aisle)_\d+|station_[a-z]+)$/;
function interiorModel(){ const g = DB.game; return g && g.status === 'playing' && g.biz !== 'idea' ? pickModel(['interior:' + g.biz], 0) : null; }
function ensureIScene(){
  if (iScene) return;
  iScene = new THREE.Scene(); iScene.background = new THREE.Color(0xBFE6FF);
  iScene.add(new THREE.HemisphereLight(0xFFFFFF, 0xC9B79C, 0.8));
  const s = new THREE.DirectionalLight(0xFFF6E5, 0.6); s.position.set(-6, 12, 10); s.castShadow = renderer.shadowMap.enabled;
  Object.assign(s.shadow.camera, {left:-12, right:12, top:12, bottom:-12}); s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; iScene.add(s);
}
// Markers under a model, grouped by kind (table_3 -> table), in order, skipping ones above this level.
function markersOf(root, lvl){
  root.updateMatrixWorld(true); const out = {};
  root.traverse(o => { if (o.isMesh) return; const n = baseName(o.name); if (!MARK_RE.test(n)) return;
    if ((o.userData.rt_level || 0) > lvl) return;
    const k = n.replace(/_\d+$/, ''), m = /_(\d+)$/.exec(n);
    (out[k] = out[k] || []).push({name:n, i:m ? +m[1] : 0, p:o.getWorldPosition(new THREE.Vector3()), q:o.getWorldQuaternion(new THREE.Quaternion())}); });
  Object.values(out).forEach(a => a.sort((x, y) => x.i - y.i)); return out;
}
// Paint text (or a drawing) onto a board mesh found in the model (sign_board, menu_board, pinboard).
function paintBoard(root, bd, lines, draw, opt){
  const b = bd.box, w = b.max.x - b.min.x, h = b.max.y - b.min.y; if (w < 0.05 || h < 0.05) return null;
  const W = 1024, H = Math.max(64, Math.round(W*h/w)), hex = '#' + bd.color.toString(16).padStart(6, '0');
  const lum = (((bd.color >> 16) & 255)*0.299 + ((bd.color >> 8) & 255)*0.587 + (bd.color & 255)*0.114)/255, bg = (opt && opt.bg) || hex, fg = (opt && opt.fg && (opt.bg || lum >= 0.55) ? opt.fg : null) || (lum < 0.55 && !(opt && opt.bg) ? '#FFFFFF' : '#1F2430');
  let tex;
  if (draw){ const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = hex; x.fillRect(0, 0, W, H); draw(x, W, H, fg); tex = new THREE.CanvasTexture(cv); }
  else tex = textTexture(lines, {w:W, h:H, bg, fg, border:false, bold:true, size:Math.min(H*(lines.length > 1 ? 0.5 : 0.68), 180)});
  tex.anisotropy = 4;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w*0.96, h*0.9), new THREE.MeshBasicMaterial({map:tex}));
  pl.position.set((b.min.x + b.max.x)/2, (b.min.y + b.max.y)/2, b.max.z + 0.012); root.add(pl); return pl;
}
function buildInterior(m){
  const g = DB.game; ensureIScene();
  if (iRoom) iScene.remove(iRoom); if (iDyn) iScene.remove(iDyn);
  iRoom = cloneModel(m, null); iModel = m; iLevel = g.level;
  iRoom.traverse(o => { const n = baseName(o.name);
    if (n === 'wall_front' || n === 'ceiling' || isCol(o)) o.visible = false;
    if ((o.userData.rt_level || 0) > g.level) o.visible = false; });
  iScene.add(iRoom); iRoom.updateMatrixWorld(true);
  iDyn = new THREE.Group(); iScene.add(iDyn);
  const M = markersOf(iRoom, g.level); iRoom.userData.M = M;
  // What you can't walk through: the room's walls, plus fittings standing on the floor.
  iObstacles.length = 0; let walls = null;
  iRoom.traverse(o => { if (!o.isMesh || !o.visible) return; const n = baseName(o.name);
    const b = new THREE.Box3().setFromObject(o);
    if (n === 'walls'){ walls = b; return; }
    if (['floor', 'ceiling', 'wall_front'].includes(n) || isCol(o)) return;
    if (b.min.y < 0.5 && b.max.y > 0.4 && (b.max.x - b.min.x)*(b.max.z - b.min.z) < 12) iObstacles.push({minX:b.min.x, maxX:b.max.x, minZ:b.min.z, maxZ:b.max.z, on:true}); });
  const rb = walls || m.box; iBounds = {minX:rb.min.x + 0.55, maxX:rb.max.x - 0.55, minZ:rb.min.z + 0.55, maxZ:rb.max.z - 0.3};
  inTargets.length = 0;
  for (const [k, arr] of Object.entries(M)) if (k.startsWith('station_')){ const e = arr[0], id = k.slice(8);
    inTargets.push({station:id, name:STATION_VERB[id] || id, verb:STATION_VERB[id] || 'Make decisions', door:{x:e.p.x, z:e.p.z}, r:1.2});
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28), new THREE.MeshBasicMaterial({color:0x2ECC71, transparent:true, opacity:0.9}));
    ring.rotation.x = -Math.PI/2; ring.position.set(e.p.x, 0.02, e.p.z); iRoom.add(ring); }
  const dm = (M.door || [])[0]; iRoom.userData.door = {x:dm ? dm.p.x : 0, z:dm ? dm.p.z : iBounds.maxZ};
  inTargets.push({exit:true, name:'outside', verb:'Go outside', door:{x:iRoom.userData.door.x, z:iRoom.userData.door.z - 0.6}, r:1.3});
}
function syncInterior(){
  if (!inside || !iRoom || iKind === 'market') return;
  const g = DB.game, m = interiorModel(); if (!g || !m){ leaveInterior(); return; }
  if (m !== iModel || g.level !== iLevel) buildInterior(m);
  iDyn.clear(); iPeople.length = 0;
  const M = iRoom.userData.M, d = g.dec, L = g.last, lvl = g.level, st = g.st || {};
  const take = (k, n) => (M[k] || []).slice(0, Math.max(0, n));
  const put = (role, e) => { const pm = pickModel([role], e.i || 0); if (!pm) return null; const o = cloneModel(pm, null);
    o.position.copy(e.p); o.quaternion.copy(e.q); iDyn.add(o); o.updateMatrixWorld(true); o.userData.M = markersOf(o, 99); return o; };
  let pv = 0;
  const person = (roles, e, seated) => { pv++;
    const grp = new THREE.Group(); grp.userData.look = {shirt:SHIRTS[(pv*3) % SHIRTS.length], pants:PANTS[pv % PANTS.length], skin:SKINS[(pv*5) % SKINS.length], hair:HAIRS[(pv*7) % HAIRS.length], roles, variant:pv*5 + lvl};
    dressPerson(grp); if (!grp.children.length) return null;
    grp.position.copy(e.p); grp.quaternion.copy(e.q);
    if (seated){ const P = grp.userData.p, hip = P.legL.position.y || 0.62; grp.position.y = e.p.y + 0.05 - hip;
      P.legL.rotation.x = P.legR.rotation.x = -Math.PI/2; P.armL.rotation.x = P.armR.rotation.x = -0.7; }
    grp.userData.seated = !!seated; grp.userData.t = pv; grp.userData.customer = roles[0] === 'townsperson'; iDyn.add(grp); iPeople.push(grp); return grp; };
  const seatOf = o => o && o.userData.M.seat ? o.userData.M.seat[0] : null;
  const turn = q => q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI));
  if (iRoom.userData.boardPlane){ iRoom.remove(iRoom.userData.boardPlane); iRoom.userData.boardPlane = null; }
  for (let i = inTargets.length - 1; i >= 0; i--) if (inTargets[i].talk) inTargets.splice(i, 1);
  if (g.biz === 'cafe'){
    take('staff', lvl === 1 ? 1 : d.staff).forEach(e => person(['staff:cafe', 'townsperson'], e, false));
    (M.equip || []).forEach((e, i) => put(i === 0 && lvl >= 4 ? 'furniture:espresso-pro' : 'furniture:espresso-basic', e));
    const seats = []; (M.table || []).forEach(e => { const t = put('furniture:cafe-table', e); if (t && t.userData.M.seat) seats.push(...t.userData.M.seat); });
    const perDay = L ? (L.rev/30)/Math.max(1, d.price || 3) : 0, n = clamp(Math.round(perDay/12), 0, seats.length + 6);
    seats.slice(0, n).forEach(e => person(['townsperson'], e, true));
    const q = (M.queue_start || [])[0];
    if (q){ const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(q.q); for (let i = 0; i < Math.min(6, n - seats.length); i++) person(['townsperson'], {p:q.p.clone().addScaledVector(dir, i*1.15), q:turn(q.q)}, false); }
    const mb = iModel.boards.menu_board; if (mb) iRoom.userData.boardPlane = paintBoard(iRoom, mb, ['Menu', (lvl === 1 ? 'Coffee ' : 'Average spend ') + money2(d.price)]);
  } else if (g.biz === 'saas'){
    const team = (lvl === 1 ? 0 : d.devs || 0) + (st.expanded ? d.reps || 0 : 0);
    take('desk', Math.max(1, team)).forEach((e, i) => { const s = seatOf(put('furniture:office-desk', e)); if (s && i < team) person(['staff:saas', 'townsperson'], s, true); });
    take('support', d.support || 0).forEach(e => { const s = seatOf(put('furniture:office-desk', e)); if (s) person(['staff:saas', 'townsperson'], s, true); });
    take('rack', clamp(Math.ceil((st.all || 0)/250), 1, 99)).forEach(e => put('furniture:server-rack', e));
  } else if (g.biz === 'shop'){
    const spots = []; (M.shelf || []).forEach(e => { const s = put('furniture:warehouse-shelf', e); if (s && s.userData.M.stock) spots.push(...s.userData.M.stock); });
    spots.slice(0, clamp(Math.ceil((st.inv || 0)/15), 0, spots.length)).forEach(e => put('furniture:parcel', e));
    const ss = (M.stock_spot || [])[0];
    if (ss) for (let i = 0; i < clamp(Math.ceil((st.pipe || 0)/40), 0, 9); i++) put('furniture:parcel', {p:ss.p.clone().add(new THREE.Vector3(((i % 3) - 1)*0.45, Math.floor(i/3)*0.42, 0)), q:ss.q, i});
    const packers = lvl === 1 ? 0 : d.packers || 0;
    take('bench', Math.max(1, packers)).forEach((e, i) => { const s = seatOf(put('furniture:packing-bench', e)); if (s && i < packers) person(['staff:shop', 'townsperson'], s, s.p.y > 0.3); });
  } else if (g.biz === 'agency'){
    const designers = lvl === 1 ? 0 : d.staff || 0;
    take('desk', Math.max(1, designers)).forEach((e, i) => { const s = seatOf(put('furniture:design-desk', e)); if (s && i < designers) person(['staff:agency', 'townsperson'], s, true); });
    const c = (M.client_seat || [])[0]; if (c && L && L.rev > 0) person(['townsperson'], c, c.p.y > 0.3);
    const pb = iModel.boards.pinboard, jobs = L ? clamp(Math.round(L.rev/Math.max(40, d.rate || 90)/40), 0, 12) : 0;
    if (pb) iRoom.userData.boardPlane = paintBoard(iRoom, pb, null, (x, W, H) => {
      const cols = ['#FFF1D6', '#F4C430', '#7CC8FF', '#FF6B5A', '#2ECC71', '#FFFFFF'], cw = W/5, ch = H/3;
      for (let i = 0; i < jobs; i++){ const cx = (i % 4)*cw*1.2 + cw*0.25, cy = Math.floor(i/4)*ch + ch*0.15; x.save(); x.translate(cx + cw*0.4, cy + ch*0.35); x.rotate(((i*37) % 9 - 4)*0.02);
        x.fillStyle = cols[i % cols.length]; x.fillRect(-cw*0.4, -ch*0.35, cw*0.8, ch*0.7); x.fillStyle = '#1F2430'; x.beginPath(); x.arc(0, -ch*0.26, Math.max(4, W*0.008), 0, 7); x.fill();
        x.fillRect(-cw*0.28, -ch*0.08, cw*0.56, ch*0.06); x.fillRect(-cw*0.28, ch*0.06, cw*0.4, ch*0.06); x.restore(); } });
  }
  addTalkTarget();
}
function addTalkTarget(){ const c = iPeople.find(x => x.userData.customer); if (c) inTargets.push({talk:true, name:'a customer', verb:'Ask a customer', door:{x:c.position.x, z:c.position.z}, r:1.6}); }
function fadeThen(text, fn){ if (reduceMotion()){ fn(); return; } const f = $('#fade'); f.textContent = text; f.classList.add('on'); setTimeout(() => { fn(); f.classList.remove('on'); }, 380); }
function enterInterior(){
  const m = interiorModel(); if (!m){ openPanel('desk'); return; }
  fadeThen(bizName(), () => {
    iKind = 'biz'; buildInterior(m); inside = true; nearTarget = null; iScene.add(player);
    const dr = iRoom.userData.door; player.position.set(dr.x, 0, dr.z - 1.4); player.rotation.y = Math.PI;
    camPos.set(player.position.x*0.4, 9.5, iBounds.maxZ + 8); camLook = null; syncInterior();
    if (errand && errand.kind === 'inspect' && errand.step === 'go') startInspection();
    else if (!iTip){ iTip = true; toast('Walk to a green ring to make decisions. The door takes you outside.'); }
  });
}
function leaveInterior(){
  inside = false; nearTarget = null; scene.add(player);
  const mk = iKind === 'market' && marketSlot; iKind = 'biz'; document.body.classList.remove('in-market'); holdTrolley(false); bayHi = null; bayTags = []; if (stock){ stock = null; renderErrand(); }
  if (mk){ const d = marketSlot.door; player.position.set(d.x - 0.8, 0, d.z); player.rotation.y = -Math.PI/2; camYaw = -Math.PI/2; camLook = null; camPos.set(d.x - 16, 14, d.z); return; }
  const d = bizSlot ? bizSlot.door : {x:0, z:6}; player.position.set(d.x, 0, d.z + 0.8); player.rotation.y = 0; camYaw = 0; camLook = null; camPos.set(d.x, 14, d.z + 16);
}
function exitInterior(){ fadeThen('Outside', leaveInterior); }
function collideIn(p){
  for (const b of iObstacles){ const cx = clamp(p.x, b.minX, b.maxX), cz = clamp(p.z, b.minZ, b.maxZ), dx = p.x - cx, dz = p.z - cz, d2 = dx*dx + dz*dz, r = 0.4;
    if (d2 < r*r){ if (d2 > 1e-6){ const dd = Math.sqrt(d2); p.x = cx + dx/dd*r; p.z = cz + dz/dd*r; } else { const opts = [[b.minX - r, p.z], [b.maxX + r, p.z], [p.x, b.minZ - r], [p.x, b.maxZ + r]]; opts.sort((a, c) => Math.hypot(a[0]-p.x, a[1]-p.z) - Math.hypot(c[0]-p.x, c[1]-p.z)); p.x = opts[0][0]; p.z = opts[0][1]; } } }
  p.x = clamp(p.x, iBounds.minX, iBounds.maxX); p.z = clamp(p.z, iBounds.minZ, iBounds.maxZ);
}


/* =========================================================
   Stations, scouting and talking: the world gives you decisions and information.
   - Each green ring in your business opens only its own decisions; the room updates as you change them.
   - Your rival's numbers reach your report only in months you went to look at them.
   - Customer comments are heard by asking a customer, not printed in the paper.
   ========================================================= */
const STATION_DECS = {
  cafe:{price:['price'], staff:['staff', 'assistant'], stock:['prep', 'quality'], marketing:['mkt']},
  saas:{price:['price', 'pb', 'pp', 'pe', 'annual'], staff:['devs', 'support', 'reps'], marketing:['mkt']},
  shop:{price:['price', 'shipfee'], stock:['order', 'quality'], staff:['packers'], marketing:['ads']},
  agency:{clients:['rate', 'pricing'], staff:['staff'], marketing:['mkt']},
};
const STATION_HELP = {price:'Your shop shows the change straight away. Customers react when you run the month.', staff:'Staff appear or leave as you change the number.',
  stock:'What you buy now is what you can sell.', marketing:'Marketing brings new customers over the coming months.', clients:'Your rate and how you charge decide which clients come to you.'};
const STATION_NOTE = {staff:'You do all the work yourself at this level. Hiring opens at Level II.', stock:'Nothing to order at this level.', marketing:'Marketing opens at Level II.'};
let curStation = null, talkIdx = 0, inPend = false;
SHEETS.station = {title:() => STATION_VERB[curStation] || 'Decisions', kicker:'', needGame:true};
SHEETS.rival = {title:() => RIVAL_NAME[DB.game.biz], kicker:'Your rival', needGame:true, ic:['eye', 'pur']};
function openStation(id){ curStation = id; SHEETS.station.kicker = g => bizName() + ' · ' + cap1(whenLabel(g)); openPanel('station'); }
function stationDecs(g, id){
  const all = decList(g).filter(x => x.id !== 'loan'), map = STATION_DECS[g.biz] || {};
  all.forEach(x => { if (g.dec[x.id] === undefined) g.dec[x.id] = x.def; });
  const mine = all.filter(x => (map[id] || []).includes(x.id)), claimed = new Set(Object.values(map).flat());
  if (id === Object.keys(map)[0]) mine.push(...all.filter(x => !claimed.has(x.id)));   // decisions without a station live at the first one
  return mine;
}
function schedIn(){ if (inPend) return; inPend = true; requestAnimationFrame(() => { inPend = false; syncInterior(); }); }
sheetBody.addEventListener('input', () => { if (inside) schedIn(); });
sheetBody.addEventListener('change', () => { if (inside) schedIn(); });

const RIVAL_RE = /rival|competitor|freelancer/i;
function scouted(g){ return g.scout !== undefined && g.scout >= g.month - 1; }
function visibleMetrics(g, list){ return scouted(g) ? list : list.filter(([l]) => !RIVAL_RE.test(l)); }
function visibleWhy(g, list){
  if (scouted(g)) return list;
  const hid = list.filter(w => RIVAL_RE.test(w.t)); if (!hid.length) return list;
  return list.filter(w => !RIVAL_RE.test(w.t)).concat([{t:'Your rival', p:'You didn’t check on your rival last month, so you don’t know their prices. Walk across the road and look before you set yours.', f:'scout the competition', s:hid[0].s}]);
}

const SMALLTALK = [['Customer', 'Nice place you have here.'], ['Regular', 'I come here most weeks.'], ['Customer', 'Not bad at all.']];
function talk(){
  const g = DB.game, v = g && g.last && g.last.voices && g.last.voices.length ? g.last.voices : SMALLTALK;
  const [who, q] = v[talkIdx % v.length]; talkIdx++;
  if (g){ g.heard = g.month; save(); }
  say(q, who); syncWorld();
}
const sayEl = document.createElement('div'); sayEl.className = 'say'; sayEl.hidden = true; sayEl.setAttribute('role', 'status'); document.body.appendChild(sayEl);
function say(q, who){ sayEl.innerHTML = `<q>${esc(q)}</q><span>${esc(who)}</span>`; sayEl.hidden = false; clearTimeout(say.h); say.h = setTimeout(() => { sayEl.hidden = true; }, 6000); }

/* Street pieces from Blender (role street:<file name>) placed around the square. */
const STREET_SPOTS = [
  ['street-lamp', -9.3, -9.3, 0], ['street-lamp', 9.3, -9.3, 0], ['street-lamp', -9.3, 9.3, Math.PI], ['street-lamp', 9.3, 9.3, Math.PI],
  ['street-lamp', -19, -30, Math.PI/2], ['street-lamp', 19, -30, -Math.PI/2], ['street-lamp', -19, 30, Math.PI/2], ['street-lamp', 19, 30, -Math.PI/2],
  ['traffic-light', 11.2, -11.2, 0], ['traffic-light', -11.2, 11.2, Math.PI], ['street-sign', -11.2, -11.2, 0], ['street-sign', 11.2, 11.2, Math.PI],
  ['bus-stop', 4.5, 19.1, Math.PI], ['bin', -6.6, -6, 0], ['bin', 6.6, 6, Math.PI], ['planter', -8.5, -3, Math.PI/2], ['planter', 8.5, 3, -Math.PI/2],
  ['bollard', -2.5, -9.4, 0], ['bollard', 2.5, -9.4, 0], ['hydrant', 7.5, -9.4, 0], ['mailbox', -7.5, 9.4, Math.PI], ['bike-rack', 4.5, 9.4, Math.PI]];
const streetPlaced = [];
function placeStreet(){
  buildRoads();
  streetPlaced.forEach(s => { scene.remove(s.o); s.box.on = false; }); streetPlaced.length = 0;
  lampGlows.forEach(s => scene.remove(s)); lampGlows.length = 0;
  for (const [name, x, z, ry] of STREET_SPOTS){ const m = pickModel(['street:' + name], 0); if (!m) continue;
    const o = cloneModel(m, null); o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); o.updateMatrixWorld(true);
    const b = (m.col || m.box).clone().applyMatrix4(o.matrixWorld), box = {minX:b.min.x, maxX:b.max.x, minZ:b.min.z, maxZ:b.max.z, on:true};
    if (name !== 'bus-stop') obstacles.push(box); streetPlaced.push({o, box}); if (name === 'street-lamp') addLampGlow(o); }
}

/* Buildings standing between the camera and the player turn see-through. */
const fadedMat = new Map();
function setFaded(slot, on){
  if (!!slot.faded === on) return; slot.faded = on;
  slot.group.traverse(o => { if (!o.isMesh) return;
    if (on){ o.userData.solidMat = o.material; o.material = [].concat(o.material).map(mm => { let f = fadedMat.get(mm); if (!f){ f = mm.clone(); f.transparent = true; f.opacity = 0.25; f.depthWrite = false; fadedMat.set(mm, f); } return f; }); if (o.material.length === 1) o.material = o.material[0]; o.castShadow = false; }
    else if (o.userData.solidMat){ o.material = o.userData.solidMat; o.castShadow = true; } });
}
function segHitsBox(x0, z0, x1, z1, b, pad){
  let t0 = 0.05, t1 = 1; const dx = x1 - x0, dz = z1 - z0;
  for (const [o, dd, lo, hi] of [[x0, dx, b.minX - pad, b.maxX + pad], [z0, dz, b.minZ - pad, b.maxZ + pad]]){
    if (Math.abs(dd) < 1e-6){ if (o < lo || o > hi) return false; continue; }
    let a = (lo - o)/dd, c = (hi - o)/dd; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false; }
  return true;
}
function fadeBlockers(p){
  for (const slot of bldgs){ const b = slot.box;
    const between = slot.group.visible && segHitsBox(p.x, p.z, camera.position.x, camera.position.z, b, 0.6);
    setFaded(slot, between); }
}


/* =========================================================
   City life: a skyline beyond the edge, neighbours filling the blocks,
   people with somewhere to go, day and night, and seasonal weather.
   ========================================================= */
let townHemi = null, townSun = null, skyline = null, dayT = 0.3, weatherFx = null, weatherKind = '';
const WIN_MATS = [], lampGlows = [], DOORS = [];
const nightMats = new Set();   // Blender materials named pal_glass or pal_glow light up at night

/* Skyline: rows of taller blocks past the outer roads, fading into the haze. */
function buildSkyline(){
  const N = 150, geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({color:0xffffff}), N);
  const cols = [0xBFD8EE, 0xD6E4F0, 0xC9D6E8, 0xE3D9EE, 0xD9E8DA, 0xEADFCF], m = new THREE.Matrix4(), c = new THREE.Color();
  let seed = 7; const R = () => (seed = (seed*16807) % 2147483647)/2147483647;
  for (let i = 0; i < N; i++){
    const side = i % 4, along = -110 + R()*220, out = 62 + R()*48, w = 6 + R()*10, d = 6 + R()*10, h = 8 + Math.pow(R(), 1.6)*46;
    const x = side < 2 ? along : (side === 2 ? -out : out + 30), z = side < 2 ? (side === 0 ? -out : out) : along;
    m.makeScale(w, h, d).setPosition(x, 0, z); mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.setHex(cols[i % cols.length]));
  }
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh); skyline = mesh;
}

/* Neighbours: two plots at the back or side of each block. Blender buildings with role filler:<name>
   replace the code-built stand-ins; several files become variants. */
const FILLER_SLOTS = [[-35, -36, 'n'], [-25, -36, 'n'], [-5, -36, 'n'], [5, -36, 'n'], [25, -36, 'n'], [35, -36, 'n'],
  [-35.5, -5, 'w'], [-35.5, 5, 'w'], [35.5, -5, 'e'], [35.5, 5, 'e'],
  [-35, 35.5, 's'], [-25, 35.5, 's'], [-5, 35.5, 's'], [5, 35.5, 's'], [25, 35.5, 's'], [35, 35.5, 's'],
  [55, -36, 'n'], [65, -36, 'n'], [55, 35.5, 's'], [65, 35.5, 's']];   // the east district
const FILLER_LOOK = [[0xFFF1D6, 0x4A4F59], [0xBFE6FF, 0x3A86FF], [0xFFD9D2, 0xE74C3C], [0xD9F2D0, 0x2ECC71], [0xFFE8A3, 0x9B59B6], [0xE8DDF5, 0x4A4F59]];
const FILLER_NAMES = ['Corner Shop', 'Bakery', 'Books', 'Flowers', 'Barber', 'Deli', 'Launderette', 'Pharmacy'];
function makeFillers(){
  FILLER_SLOTS.forEach(([x, z, face], i) => {
    const [c, r] = FILLER_LOOK[i % FILLER_LOOK.length], h = [7.5, 10.5, 13.5, 9, 12.5, 7.5, 11, 15][i % 8];
    const slot = makeBuilding({x, z, w:9, d:8, h, color:c, roofColor:r, face, window:0xBFE6FF, sign:[FILLER_NAMES[i % FILLER_NAMES.length]], role:'filler', variant:(i*3) % 8, noSign:true});   // the model keeps its own Blender colours
    slot.signFor = m => [FILLER_SIGN[fileId(m)] || FILLER_NAMES[i % FILLER_NAMES.length]]; slot.fillerIndex = i;
    if (i === PARK_SLOT) slot.parkPlot = true; else DOORS.push(slot.door);
  });
}

/* Walkers follow the pavements round every block and cross at the corners; some pop into a building for a while. */
const WALK = {nodes:[], adj:[]};
function buildWalkGraph(){
  const key = (x, z) => x + ',' + z, idx = {};
  const node = (x, z) => { const k = key(x, z); if (idx[k] === undefined){ idx[k] = WALK.nodes.length; WALK.nodes.push([x, z]); WALK.adj.push([]); } return idx[k]; };
  const link = (a, b) => { if (!WALK.adj[a].includes(b)){ WALK.adj[a].push(b); WALK.adj[b].push(a); } };
  for (const cx of [-30, 0, 30, 60]) for (const cz of [-30, 0, 30]){
    const a = node(cx - 11, cz - 11), b = node(cx + 11, cz - 11), c = node(cx + 11, cz + 11), d = node(cx - 11, cz + 11);
    link(a, b); link(b, c); link(c, d); link(d, a);
  }
  // zebra-style crossings between neighbouring blocks at each junction corner
  WALK.nodes.forEach(([x, z], i) => WALK.nodes.forEach(([x2, z2], j) => { if (j > i && ((Math.abs(x - x2) === 8 && z === z2) || (Math.abs(z - z2) === 8 && x === x2))) link(i, j); }));
}
function makeWalkers(n){
  buildWalkGraph();
  for (let i = 0; i < n; i++){
    const g = makePerson(SHIRTS[(i*3) % SHIRTS.length], PANTS[i % PANTS.length], C.skin[i % 4], HAIRS[(i*2) % HAIRS.length], 'townsperson', i);
    const at = (i*7) % WALK.nodes.length, [x, z] = WALK.nodes[at];
    g.position.set(x, 0, z);
    npcs.push({g, from:at, to:WALK.adj[at][0], prev:-1, speed: i % 6 === 0 ? 3.4 : 1.4 + (i % 3)*0.3, door:null, hideUntil:0, t:i*1.7});
  }
}
function sitPose(g, seatY){ const P = g.userData.p, hip = P.legL.position.y || 0.62; g.position.y = seatY + 0.04 - hip; P.legL.rotation.x = P.legR.rotation.x = -Math.PI/2; P.armL.rotation.x = P.armR.rotation.x = -0.35; }
const sitters = [];
function makeLoiterers(){
  // people on benches and at the bus stop
  [[-4.6, -6], [5.4, 0], [-5.4, 6]].forEach(([x, z], i) => { const g = makePerson(SHIRTS[(i + 5) % SHIRTS.length], PANTS[(i + 1) % PANTS.length], C.skin[(i + 2) % 4], HAIRS[(i + 1) % HAIRS.length], 'townsperson', 40 + i);
    g.position.set(x, 0, z + 0.05); g.rotation.y = 0; sitters.push({g, seat:0.45}); });
  [[3.2, 18.7], [4.6, 18.6], [6.0, 18.9]].forEach(([x, z], i) => { const g = makePerson(SHIRTS[(i + 2) % SHIRTS.length], PANTS[(i + 3) % PANTS.length], C.skin[(i + 3) % 4], HAIRS[(i + 4) % HAIRS.length], 'townsperson', 50 + i);
    g.position.set(x, 0, z); g.rotation.y = Math.PI; sitters.push({g, seat:null}); });
}
function updateWalkers(dt){
  for (const w of npcs){
    if (w.hideUntil){ if (T < w.hideUntil) continue; w.hideUntil = 0; w.g.visible = true; }
    const tgt = w.door ? [w.door.x, w.door.z] : WALK.nodes[w.to], p = w.g.position, dx = tgt[0] - p.x, dz = tgt[1] - p.z, dist = Math.hypot(dx, dz), step = w.speed*dt;
    if (dist > step){ const nx = p.x + dx/dist*step, nz = p.z + dz/dist*step;
      if (cars.some(c => (c.speed > 0.4 || c.blocker !== w.g) && nx > c.box.minX - 0.35 && nx < c.box.maxX + 0.35 && nz > c.box.minZ - 0.35 && nz < c.box.maxZ + 0.35) && (w.waited = (w.waited || 0) + dt) < 8){ animatePerson(w.g, 0, false); continue; }
      w.waited = 0; p.x = nx; p.z = nz; w.g.rotation.y = Math.atan2(dx, dz); animatePerson(w.g, T*(w.speed/1.6) + w.t, true);
      for (const c of cars) nudgeOut(p, c);   // never inside a vehicle: step aside instead
      continue; }
    p.x = tgt[0]; p.z = tgt[1];
    if (w.door){   // went inside: come out of another door a little later, then head for the nearest corner
      w.g.visible = false; w.hideUntil = T + 4 + Math.random()*10;
      const out = DOORS.concat(targets.map(t => t.door))[Math.floor(Math.random()*(DOORS.length + targets.length))] || w.door;
      w.g.position.set(out.x, 0, out.z); w.door = null;
      let best = 0, bd = 1e9; WALK.nodes.forEach(([x, z], i) => { const d = Math.hypot(x - out.x, z - out.z); if (d < bd){ bd = d; best = i; } });
      w.prev = -1; w.to = best; continue;
    }
    const here = w.to, opts = WALK.adj[here].filter(j => j !== w.prev);
    if (Math.random() < 0.14){   // pop into a nearby building
      const near = DOORS.concat(targets.filter(t => !t.talk && !t.rival && !t.loc2).map(t => t.door)).filter(d => Math.hypot(d.x - WALK.nodes[here][0], d.z - WALK.nodes[here][1]) < 13);
      if (near.length){ w.door = near[Math.floor(Math.random()*near.length)]; continue; }
    }
    w.prev = here; w.to = (opts.length ? opts : WALK.adj[here])[Math.floor(Math.random()*(opts.length || WALK.adj[here].length))];
  }
  for (const s of sitters){ if (s.seat !== null && s.g.userData.p && !s.posed){ sitPose(s.g, s.seat); s.posed = s.g.userData.look.dressed || 'stand-in'; }
    if (s.seat !== null && s.posed && s.posed !== (s.g.userData.look.dressed || 'stand-in')) s.posed = null; }
}

/* Day and night: a five-minute day. Lamps and windows light up after sunset. Menu can keep it daytime. */
const SKY_DAY = new THREE.Color(0x8FD3FF), SKY_DUSK = new THREE.Color(0xFFB98A), SKY_NIGHT = new THREE.Color(0x2E4A7E), SKY_RAIN = new THREE.Color(0x9AAAB8);
let glowTex = null;
function glowTexture(){ if (glowTex) return glowTex; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(0.35, 'rgba(255,214,120,0.55)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(cv); return glowTex; }
function addLampGlow(o){
  const b = new THREE.Box3().setFromObject(o), s = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture(), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, opacity:0}));
  s.position.set((b.min.x + b.max.x)/2, b.max.y - 0.55, (b.min.z + b.max.z)/2); s.scale.set(3.2, 3.2, 1); scene.add(s); lampGlows.push(s); return s;
}
function updateSky(dt){
  const g = DB.game, off = S().nightOff;
  dayT = (dayT + dt/300) % 1;
  const f = 0.5 + 0.5*Math.cos((dayT - 0.5)*Math.PI*2), light = off ? 1 : Math.min(1, Math.max(0, (f - 0.1)/0.42));
  const dusk = off ? 0 : Math.max(0, 1 - Math.abs(light - 0.45)/0.3)*0.55, wet = weatherKind === 'rain' ? 0.45 : weatherKind === 'snow' ? 0.25 : 0;
  const sky = SKY_NIGHT.clone().lerp(SKY_DAY, light).lerp(SKY_DUSK, dusk*(1 - wet)).lerp(SKY_RAIN, wet*light);
  scene.background.copy(sky); scene.fog.color.copy(sky);
  // A city never gets truly dark: street and window light keep a soft bluish glow at night, with moonlight.
  townHemi.intensity = 0.5 + 0.1*light - wet*0.05; townHemi.color.copy(new THREE.Color(0xC4D2FF).lerp(new THREE.Color(0xFFFFFF), light));
  townSun.intensity = 0.24 + 0.28*light*(1 - wet*0.5); townSun.color.copy(new THREE.Color(0xCFDCFF).lerp(new THREE.Color(0xFFF6E5), light).lerp(new THREE.Color(0xFF9A5C), dusk));
  const n = 1 - light, glow = Math.max(0, (n - 0.35)/0.65);
  lampGlows.forEach(s => { s.material.opacity = glow; s.visible = glow > 0.01; });
  const em = new THREE.Color(0xFFCE6E).multiplyScalar(glow*0.85);
  WIN_MATS.forEach(m => m.emissive && m.emissive.copy(em)); nightMats.forEach(m => m.emissive && m.emissive.copy(em));
  if (skyline) skyline.material.color.setScalar(0.45 + 0.55*light);
}

/* Weather follows the season from Level IV: snow in winter, rain in some spring and autumn months. */
function weatherFor(g){
  if (!g || g.status !== 'playing' || !FEAT(g.level).season) return '';
  const moy = g.month % 12; if (moy === 11 || moy === 0 || moy === 1) return 'snow';
  if ([3, 9, 10].includes(moy) && ((g.seed || 1)*31 + g.month*17) % 10 < 6) return 'rain';
  return '';
}
function setWeather(kind){
  if (kind === weatherKind) return; weatherKind = kind;
  if (weatherFx){ scene.remove(weatherFx); weatherFx.geometry.dispose(); weatherFx = null; }
  if (!kind) return;
  const n = kind === 'snow' ? 1400 : 1100, pos = new Float32Array(n*(kind === 'rain' ? 6 : 3));
  for (let i = 0; i < n; i++){ const x = (Math.random() - 0.5)*70, y = Math.random()*30, z = (Math.random() - 0.5)*70;
    if (kind === 'rain'){ pos.set([x, y, z, x - 0.12, y - 0.9, z], i*6); } else pos.set([x, y, z], i*3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  weatherFx = kind === 'rain' ? new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color:0xCFE3FF, transparent:true, opacity:0.55}))
    : new THREE.Points(geo, new THREE.PointsMaterial({color:0xFFFFFF, size:0.22, transparent:true, opacity:0.95}));
  weatherFx.frustumCulled = false; scene.add(weatherFx);
}
function updateWeather(dt){
  if (!weatherFx) return;
  weatherFx.position.set(camera.position.x*0 + player.position.x, 0, player.position.z);
  const a = weatherFx.geometry.attributes.position, arr = a.array, rain = weatherKind === 'rain', fall = (rain ? 22 : 2.2)*dt, stride = rain ? 6 : 3;
  for (let i = 0; i < arr.length; i += stride){
    arr[i + 1] -= fall; if (rain){ arr[i + 4] -= fall; arr[i] -= fall*0.13; arr[i + 3] -= fall*0.13; } else arr[i] += Math.sin(T + i)*0.004;
    if (arr[i + 1] < 0){ const x = (Math.random() - 0.5)*70, z = (Math.random() - 0.5)*70; arr[i] = x; arr[i + 1] += 30; arr[i + 2] = z; if (rain){ arr[i + 3] = x - 0.12; arr[i + 4] = arr[i + 1] - 0.9; arr[i + 5] = z; } }
  }
  a.needsUpdate = true;
}


/* =========================================================
   Round 4 city: neighbours' shop signs, the four house variants, skyline
   models, traffic, street life, a pocket park, the billboard and the
   things people carry. Every piece uses its Blender model when loaded;
   traffic falls back to simple code-built cars.
   ========================================================= */
const PARK_SLOT = 7;   // the plot (index in FILLER_SLOTS) that becomes a pocket park
const FILLER_SIGN = {bakery:'Bakery', 'corner-shop':'Corner Shop', launderette:'Launderette', pharmacy:'Pharmacy'};
const HOUSE_ORDER = ['house-home', 'house-flats', 'house-cottage', 'house-workshop'];
const SIGN_INK = {cafe:'#9A5B00', saas:'#1F5FC9', shop:'#B8241A', agency:'#6E2F8E', idea:'#1E7A44'};
const fileId = m => (m.file || '').split('/').pop().replace(/\.(glb|gltf)$/i, '');
function sortModels(){
  // The four round-4 houses replace the old one; the pine and blossom trees join the round tree.
  const H = MODELS.house;
  if (H && H.some(m => fileId(m) !== 'house'))
    MODELS.house = H.filter(m => fileId(m) !== 'house').sort((a, b) => HOUSE_ORDER.indexOf(fileId(a)) - HOUSE_ORDER.indexOf(fileId(b)));
  const more = ['street:tree-pine', 'street:tree-blossom'].map(r => (MODELS[r] || [])[0]).filter(Boolean);
  if (MODELS.tree && MODELS.tree.length && more.length) MODELS.tree = [MODELS.tree.find(m => !more.includes(m)) || MODELS.tree[0]].concat(more);
}
const boxOf = (m, o) => { o.updateMatrixWorld(true); const b = (m.col || m.box).clone().applyMatrix4(o.matrixWorld); return {minX:b.min.x, maxX:b.max.x, minZ:b.min.z, maxZ:b.max.z, on:true}; };
const quarter = a => Math.round(a/(Math.PI/2))*(Math.PI/2);

/* ---------- Skyline: Blender towers past the outer roads ---------- */
let skyModels = null;
function placeSkylineModels(){
  const list = Object.keys(MODELS).filter(r => /^skyline:/.test(r)).map(r => MODELS[r][0]).filter(Boolean);
  if (!list.length) return;
  if (skyModels) scene.remove(skyModels);
  skyModels = new THREE.Group(); scene.add(skyModels); if (skyline) skyline.visible = false;
  let seed = 11; const R = () => (seed = (seed*16807) % 2147483647)/2147483647;
  for (let i = 0; i < 48; i++){
    const side = i % 4, k = i >> 2, along = -100 + k*(200/11) + (R() - 0.5)*6, out = 68 + R()*34;
    const x = side < 2 ? along : (side === 2 ? -out : out + 30), z = side < 2 ? (side === 0 ? -out : out) : along;
    const m = list[(i*5 + k) % list.length], o = cloneModel(m, null);   // keeps its Blender colours
    o.position.set(x, 0, z); o.rotation.y = quarter(Math.atan2(-x, -z)); o.scale.setScalar(0.85 + R()*0.35);
    o.traverse(q => { if (q.isMesh){ q.castShadow = false; q.receiveShadow = false; } });
    skyModels.add(o);
  }
}

/* ---------- Street life: stalls, carts, parasols, an ATM, a phone booth ---------- */
const STREET4 = [['market-stall', -7.8, 3.5, Math.PI/2], ['ice-cream-cart', -3, 8.3, Math.PI], ['cafe-parasol-set', -4.2, -19.3, 0], ['cafe-parasol-set', 4.2, -19.3, 0],
  ['newspaper-box', 2.3, -0.6, 0], ['atm', -20.3, 3.4, Math.PI/2], ['phone-booth', -11, -6, Math.PI/2], ['bicycle-parked', 11, 6.5, -Math.PI/2]];
const city4 = [];   // {o, box}
function clearCity4(){ city4.forEach(c => { if (c.o.parent) c.o.parent.remove(c.o); if (c.box) c.box.on = false; }); city4.length = 0; }
function put4(name, x, z, ry, solid = true, parent = scene, tint = null){
  const m = pickModel([name.includes(':') ? name : 'street:' + name], 0); if (!m) return null;
  const o = cloneModel(m, tint); o.position.set(x, 0, z); o.rotation.y = ry; parent.add(o);
  const box = solid ? boxOf(m, o) : null; if (box) obstacles.push(box); city4.push({o, box}); return {o, m};
}
let billboard = null, construction = null, foodTruck = null, parkOn = false;
function placeCity4(){
  if (!scene) return;
  clearCity4();
  placeSkylineModels();
  STREET4.forEach(([n, x, z, ry]) => put4(n, x, z, ry));
  foodTruck = put4('vehicle:food-truck', 7.8, -3, 0);
  billboard = put4('billboard', -30, -21.4, 0); if (billboard) billboard.key = '';
  construction = put4('construction-set', 30, -26, 0); if (construction){ construction.o.visible = false; city4[city4.length - 1].box.on = false; construction.box = city4[city4.length - 1].box; }
  placePark(); placeMarketYard();
  syncCity4();
}
/* The billboard shows your business while you spend on marketing; a building
   site fills the second-location plot at Levels V and Real life until you expand. */
function syncCity4(){
  const g = DB.game, playing = !!(g && g.status === 'playing');
  if (billboard && billboard.m.boards.ad_board){
    const spend = playing ? (g.dec.mkt || g.dec.ads || 0) : 0, key = spend > 0 ? bizName() + '|' + g.biz : 'empty';
    if (key !== billboard.key){
      if (billboard.plane) billboard.o.remove(billboard.plane);
      const lines = spend > 0 ? [bizName(), {cafe:'Fresh coffee, just across the square', saas:'Try it free this month', shop:'Backpacks, delivered fast', agency:'Design that gets noticed', idea:'Open now'}[g.biz]] : ['Advertise here', 'Spend on marketing to fill this board'];
      billboard.plane = paintBoard(billboard.o, billboard.m.boards.ad_board, lines, null, spend > 0 ? {bg:{cafe:'#F4C430', saas:'#3A86FF', shop:'#E74C3C', agency:'#9B59B6', idea:'#2ECC71'}[g.biz] || '#FFFFFF', fg:'#FFFFFF'} : null);
      billboard.key = key;
    }
  }
  if (construction){ const on = playing && FEAT(g.level).expand && !(g.st && g.st.expanded); construction.o.visible = on; construction.box.on = on; }
}

/* ---------- Pocket park on one neighbour plot ---------- */
let parkGroup = null;
function placePark(){
  const need = ['fountain', 'playground', 'hedge', 'park-gate'].every(n => pickModel(['street:' + n], 0));
  const slot = bldgs.find(s => s.parkPlot);
  if (parkGroup){ scene.remove(parkGroup); parkGroup = null; }
  if (!need || !slot){ if (slot){ slot.group.visible = true; slot.box.on = true; } parkOn = false; return; }
  slot.group.visible = false; slot.box.on = false; parkOn = true;
  const [x, z, face] = FILLER_SLOTS[PARK_SLOT], grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ROT[face]; scene.add(grp); parkGroup = grp;
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), mat(0x6CC75A)); lawn.rotation.x = -Math.PI/2; lawn.position.y = 0.04; lawn.receiveShadow = true; grp.add(lawn);
  const longX = n => { const m = pickModel(['street:' + n], 0), s = m.box.getSize(new THREE.Vector3()); return s.x >= s.z; };
  const hedgeRy = along => (longX('hedge') === along) ? 0 : Math.PI/2;
  const p = (n, lx, lz, ry, solid = true, tint = null) => put4(n, lx, lz, ry, solid, grp, tint);
  grp.updateMatrixWorld(true);
  p('hedge', -2.3, -3.6, hedgeRy(true), true, {leaves:0x4FA83D}); p('hedge', 2.3, -3.6, hedgeRy(true), true, {leaves:0x4FA83D});
  p('hedge', -4.1, -1.4, hedgeRy(false), true, {leaves:0x4FA83D}); p('hedge', 4.1, -1.4, hedgeRy(false), true, {leaves:0x4FA83D});
  p('fountain', -1.7, -0.7, 0); p('playground', 2.2, -1.3, 0);
  p('flower-bed', -3.1, 2.4, 0); p('flower-bed', 3.1, 2.4, 0); p('picnic-table', 0.6, 2.0, Math.PI/2);
  const gate = p('park-gate', 0, 3.7, 0, false);
  if (gate && gate.m.boards.sign_board) paintBoard(gate.o, gate.m.boards.sign_board, ['Town Park']);
  const gw = grp.localToWorld(new THREE.Vector3(0, 0, 4.8)); DOORS.push({x:gw.x, z:gw.z});
}

/* ---------- Traffic: cars, taxis and vans drive the right-hand lanes ---------- */
const NODE_X = [-45, -15, 15, 45, 75], NODE_Z = [-45, -15, 15, 45], LANE = 1.75, HALF = 5, STOP_GAP = 1.5;
const LIGHTS = new Set(['-15,-15', '15,-15', '-15,15', '15,15']);
const BUS_ROUTE = [[-15, 15], [15, 15], [15, -15], [-15, -15]];
const CAR_COLS = [0xE74C3C, 0x3A86FF, 0x2ECC71, 0x9B59B6, 0xFF6B5A, 0xF5F5F5, 0x1F2430, 0x7CC8FF];
const cars = [], occupied = {};
const nk = (a) => a[0] + ',' + a[1];
function nbrs(n){ const i = NODE_X.indexOf(n[0]), j = NODE_Z.indexOf(n[1]), o = [];
  if (i > 0) o.push([NODE_X[i - 1], n[1]]); if (i < NODE_X.length - 1) o.push([NODE_X[i + 1], n[1]]); if (j > 0) o.push([n[0], NODE_Z[j - 1]]); if (j < NODE_Z.length - 1) o.push([n[0], NODE_Z[j + 1]]); return o; }
const dirOf = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx/l, dz/l]; };
const rightOf = d => [-d[1], d[0]];
function roadPath(a, b){ const d = dirOf(a, b), r = rightOf(d);
  const p0 = [a[0] + d[0]*HALF + r[0]*LANE, a[1] + d[1]*HALF + r[1]*LANE], p2 = [b[0] - d[0]*HALF + r[0]*LANE, b[1] - d[1]*HALF + r[1]*LANE];
  return {p0, p1:[(p0[0] + p2[0])/2, (p0[1] + p2[1])/2], p2, len:Math.hypot(p2[0] - p0[0], p2[1] - p0[1])}; }
function turnPath(a, b, c){ const d = dirOf(a, b), e = dirOf(b, c), r = rightOf(d), r2 = rightOf(e);
  const p0 = [b[0] - d[0]*HALF + r[0]*LANE, b[1] - d[1]*HALF + r[1]*LANE], p2 = [b[0] + e[0]*HALF + r2[0]*LANE, b[1] + e[1]*HALF + r2[1]*LANE];
  const straight = Math.abs(d[0]*e[0] + d[1]*e[1]) > 0.9, p1 = straight ? [(p0[0] + p2[0])/2, (p0[1] + p2[1])/2] : [b[0] + r[0]*LANE + r2[0]*LANE, b[1] + r[1]*LANE + r2[1]*LANE];
  let len = 0, prev = p0; for (let i = 1; i <= 8; i++){ const q = bez({p0, p1, p2}, i/8); len += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
  return {p0, p1, p2, len}; }
function bez(P, t){ const u = 1 - t; return [u*u*P.p0[0] + 2*u*t*P.p1[0] + t*t*P.p2[0], u*u*P.p0[1] + 2*u*t*P.p1[1] + t*t*P.p2[1]]; }
function bezDir(P, t){ const u = 1 - t, x = 2*u*(P.p1[0] - P.p0[0]) + 2*t*(P.p2[0] - P.p1[0]), z = 2*u*(P.p1[1] - P.p0[1]) + 2*t*(P.p2[1] - P.p1[1]), l = Math.hypot(x, z) || 1; return [x/l, z/l]; }
function standInCar(color, bus){
  const g = new THREE.Group(), L = bus ? 10 : 4, W = bus ? 2.5 : 1.8, H = bus ? 2.9 : 1.05;
  addBox(g, W, H, L, color, 0, 0.35 + H/2, 0); if (!bus) addBox(g, W*0.9, 0.6, L*0.5, 0xBFE6FF, 0, 0.35 + H + 0.3, -0.2);
  for (const [n, x, z] of [['wheel_FL', W/2, L*0.32], ['wheel_FR', -W/2, L*0.32], ['wheel_RL', W/2, -L*0.32], ['wheel_RR', -W/2, -L*0.32]]){
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 10), mat(0x1F2430)); w.rotation.z = Math.PI/2; const piv = new THREE.Group(); piv.name = n; piv.position.set(x, 0.36, z); piv.add(w); g.add(piv); }
  return g;
}
function makeTraffic(){
  const edges = []; NODE_X.forEach(x => NODE_Z.forEach(z => nbrs([x, z]).forEach(n => edges.push([[x, z], n]))));
  const pick = [3, 9, 14, 20, 27, 33, 38, 44].map(i => edges[i % edges.length]);
  pick.forEach(([a, b], i) => addCar({from:a, to:b, s:4 + (i % 3)*5, color:CAR_COLS[i % CAR_COLS.length], variant:i}));
  addCar({from:BUS_ROUTE[0], to:BUS_ROUTE[1], s:2, color:0x3A86FF, bus:true, route:1});
}
function addCar(o){
  const c = Object.assign({phase:'road', speed:0, max:o.bus ? 5.5 : 7 + (o.variant % 3)*0.8, len:o.bus ? 10.2 : 4.3, dressed:null, holding:null}, o);
  c.path = roadPath(c.from, c.to); c.grp = new THREE.Group(); scene.add(c.grp);
  c.box = {minX:0, maxX:0, minZ:0, maxZ:0, on:true}; obstacles.push(c.box);
  cars.push(c); dressCar(c);
  const f = bez(c.path, c.s/c.path.len), d = dirOf(c.from, c.to); c.trail = [[f[0] - d[0]*(c.len + 1), f[1] - d[1]*(c.len + 1)], f]; c.dir = d; placeCar(c);
}
function vehicleModels(){ return (MODELS.vehicle || []).filter(m => !/city-bus|food-truck/.test(fileId(m))); }
function dressCar(c){
  const m = c.bus ? pickModel(['vehicle:city-bus'], 0) : (vehicleModels()[c.variant % Math.max(1, vehicleModels().length)] || null);
  const key = m || 'stand-in'; if (c.dressed === key) return;
  c.grp.children.slice().forEach(ch => c.grp.remove(ch));
  const obj = m ? cloneModel(m, {paint:c.color}) : standInCar(c.color, c.bus);
  if (m){ const s = m.box.getSize(new THREE.Vector3()); c.len = s.z + 0.4; c.wid = s.x; } else c.wid = c.bus ? 2.5 : 1.8;
  c.grp.add(obj); c.dressed = key;
  c.wheels = []; obj.traverse(o => { if (/^wheel_/.test(o.name)) c.wheels.push(o); });
}
function dressCars(){ cars.forEach(dressCar); }
/* Each vehicle drives its front axle along the lane, and the back axle follows exactly where
   the front went (like a train), so long vehicles take corners naturally and straighten up
   as soon as they're through. */
const front = c => bez(c.path, Math.min(1, Math.max(0, c.s)/(c.path.len || 1)));
function placeCar(c){
  // the last trail point follows the front; a new point is kept every 25 cm, whatever the frame rate
  const f = front(c), W = c.len*0.6, tr = c.trail, n = tr.length;
  if (n >= 2 && Math.hypot(f[0] - tr[n - 2][0], f[1] - tr[n - 2][1]) < 0.25) tr[n - 1] = f; else tr.push(f);
  let need = W, prev = f, rear = null;
  for (let i = tr.length - 2; i >= 0; i--){ const q = tr[i], d = Math.hypot(prev[0] - q[0], prev[1] - q[1]);
    if (d >= need){ const t = need/d; rear = [prev[0] + (q[0] - prev[0])*t, prev[1] + (q[1] - prev[1])*t]; if (i > 1) tr.splice(0, i - 1); break; }
    need -= d; prev = q; }
  if (!rear){ const d0 = c.dir; rear = [prev[0] - d0[0]*need, prev[1] - d0[1]*need]; }
  const dx = f[0] - rear[0], dz = f[1] - rear[1], l = Math.hypot(dx, dz) || 1, d = [dx/l, dz/l];
  // body centre: the axles sit 20% in from each end of the vehicle
  const mx = (f[0] + rear[0])/2, mz = (f[1] + rear[1])/2;
  c.grp.position.set(mx, 0, mz); c.grp.rotation.y = Math.atan2(d[0], d[1]); c.dir = d; c.mid = [mx, mz];
  const w = (c.wid || 1.8)/2 + 0.15, hx = Math.abs(d[0])*c.len/2 + Math.abs(d[1])*w, hz = Math.abs(d[1])*c.len/2 + Math.abs(d[0])*w;
  Object.assign(c.box, {minX:mx - hx, maxX:mx + hx, minZ:mz - hz, maxZ:mz + hz});
}
function lightGreen(node, d){
  if (!LIGHTS.has(nk(node))) return true;
  const cyc = T % 18, alongX = Math.abs(d[0]) > 0.5;
  if (cyc > 7.5 && cyc < 9 || cyc > 16.5) return false;   // all red between phases
  return alongX ? cyc < 9 : cyc >= 9;
}
function nextNode(c){
  if (c.bus){ c.route = (c.route + 1) % BUS_ROUTE.length; return BUS_ROUTE[c.route]; }
  const opts = nbrs(c.to).filter(n => nk(n) !== nk(c.from)); return opts[Math.floor(Math.random()*opts.length)] || c.from;
}
/* Push a person standing inside a vehicle's outline out to its nearest side. */
function nudgeOut(p, c){
  if (!c.mid) return;
  const d = c.dir, rx = p.x - c.mid[0], rz = p.z - c.mid[1], along = rx*d[0] + rz*d[1], side = -rx*d[1] + rz*d[0], L = c.len/2 + 0.25, W = (c.wid || 1.8)/2 + 0.25;
  if (Math.abs(along) >= L || Math.abs(side) >= W) return;
  const outSide = W - Math.abs(side), outEnd = L - Math.abs(along);
  if (outSide <= outEnd){ const k = (side >= 0 ? 1 : -1)*outSide; p.x += -d[1]*k; p.z += d[0]*k; }
  else { const k = (along >= 0 ? 1 : -1)*outEnd; p.x += d[0]*k; p.z += d[1]*k; }
}
function blockedAhead(c){   // a person (or the player) in front of the vehicle
  const ppl = [player].concat(npcs.filter(w => w.g.visible).map(w => w.g)), d = c.dir, m = c.mid, half = (c.wid || 1.8)/2 + 0.7;
  const waiting = new Set(npcs.filter(w => w.waited > 0).map(w => w.g));   // people beside the car who are already giving way
  let best = 1e9; c.blocker = null;
  for (const g of ppl){ const rx = g.position.x - m[0], rz = g.position.z - m[1], along = rx*d[0] + rz*d[1], lat = Math.abs(rx*d[1] - rz*d[0]);
    // ahead of the bumper, or beside the front half of the vehicle (where a turning car would sweep)
    const near = !waiting.has(g) && ((along > c.len/2 - 0.4 && along < c.len/2 + 6 && lat < half) || (along > -0.2 && along <= c.len/2 - 0.4 && lat < (c.wid || 1.8)/2 + 0.55));
    if (near){ const room = Math.max(0, along - c.len/2 - 1.2); if (room < best){ best = room; c.blocker = g; } } }
  return best;
}
let busStopUntil = 0, busDwell = 0;
const BUS_STOP_S = 15.5;   // where the bus's front axle stops beside the shelter
const rearS = c => c.s - c.len*0.8;   // how far the back bumper is along the current road
function updateTraffic(dt){
  for (const w of npcs) if (w.g.visible) for (const c of cars) nudgeOut(w.g.position, c);
  for (const c of cars){
    let room;                                   // how far the front bumper may still go
    if (c.phase === 'road'){
      const line = c.path.len - c.len*0.2 - STOP_GAP;   // front axle position that leaves the bumper behind the stop line
      room = c.go ? 99 : line - c.s;
      for (const o of cars){ if (o === c || nk(o.from) !== nk(c.from) || nk(o.to) !== nk(c.to)) continue;
        const oRear = o.phase === 'road' ? (o.s > c.s ? rearS(o) : null) : c.path.len + o.s - o.len*0.8;   // a car ahead, even one already turning
        if (oRear !== null) room = Math.min(room, oRear - (c.s + c.len*0.2) - 1.5); }
      if (c.bus && nk(c.from) === nk(BUS_ROUTE[0]) && !busDwell && !c.leftStop && c.s < BUS_STOP_S) room = Math.min(room, BUS_STOP_S - c.s);
      if (!c.go && line - c.s < 0.6){
        if (!c.next) c.next = nextNode(c);
        const free = !occupied[nk(c.to)], green = lightGreen(c.to, c.dir);
        const exitRoom = cars.every(o => o === c || !(nk(o.from) === nk(c.to) && nk(o.to) === nk(c.next) && (o.phase !== 'road' || rearS(o) < c.len + 1.5)));
        if (free && green && exitRoom){ occupied[nk(c.to)] = c; c.holding = nk(c.to); c.go = true; room = 99; }
      }
    } else room = 99;
    room = Math.min(room, blockedAhead(c));
    if (c.bus && busDwell){ busDwell -= dt; room = 0; if (busDwell <= 0){ busDwell = 0; c.leftStop = true; } }
    const want = Math.max(0, Math.min(c.max, Math.sqrt(Math.max(0, 2*6*Math.max(0, room)))));
    c.speed += clamp(want - c.speed, -12*dt, 4*dt); if (room <= 0.05) c.speed = Math.min(c.speed, 0);
    c.s += c.speed*dt;
    if (c.bus && c.phase === 'road' && nk(c.from) === nk(BUS_ROUTE[0]) && !busDwell && !c.leftStop && c.s >= BUS_STOP_S - 0.2){ busDwell = 5; c.speed = 0; boardBus(); }
    if (c.phase === 'road' && c.go && c.s >= c.path.len){ c.s -= c.path.len; c.phase = 'turn'; c.go = false; c.path = turnPath(c.from, c.to, c.next); }
    if (c.phase === 'turn' && c.s >= c.path.len){ c.s -= c.path.len; c.from = c.to; c.to = c.next; c.next = null; c.phase = 'road'; c.path = roadPath(c.from, c.to); c.leftStop = false; }
    // the crossing is free again only once the back of the vehicle has left it
    if (c.holding && c.phase === 'road' && !c.go && rearS(c) > 0.5){ if (occupied[c.holding] === c) occupied[c.holding] = null; c.holding = null; }
    placeCar(c);
    if (c.wheels) c.wheels.forEach(w => w.rotation.x += c.speed*dt/0.36);
  }
}
/* People waiting at the bus stop get on, and others turn up later. */
function boardBus(){
  const waiting = sitters.filter(s => s.seat === null && s.g.visible);
  waiting.forEach((s, i) => setTimeout(() => { s.g.visible = false; setTimeout(() => { s.g.visible = true; }, 30000 + i*9000); }, 600 + i*700));
}

/* ---------- Things people carry: dogs on walks, shopping bags, coffee, umbrellas in the rain ---------- */
const companions = [];
function dressExtras(){
  companions.forEach(c => { if (c.o.parent) c.o.parent.remove(c.o); }); companions.length = 0;
  const dog = pickModel(['extra:dog'], 0), bag = pickModel(['extra:shopping-bag'], 0), cup = pickModel(['extra:coffee-cup'], 0), umb = pickModel(['extra:umbrella'], 0);
  npcs.forEach((w, i) => {
    const P = w.g.userData.p || {};
    if (dog && i % 6 === 1){ const o = cloneModel(dog, {hair:[0x8C5A2B, 0xF5F0E6, 0x1F2430][i % 3]}); scene.add(o);
      companions.push({kind:'dog', w, o, legs:['leg_FL', 'leg_FR', 'leg_RL', 'leg_RR'].map(n => o.getObjectByName(n)).filter(Boolean)}); }
    if (bag && i % 5 === 2 && P.armL && P.armL.isObject3D){ const o = cloneModel(bag, null); o.position.set(0, -0.8, 0); P.armL.add(o); companions.push({kind:'held', o}); }
    if (cup && i % 7 === 3 && P.armR && P.armR.isObject3D){ const o = cloneModel(cup, null); o.position.set(0, -0.82, 0.1); P.armR.add(o); companions.push({kind:'held', o}); }
    if (umb){ const o = cloneModel(umb, null); o.position.set(0.28, 1.15, 0.1); o.visible = false; w.g.add(o); companions.push({kind:'umbrella', o, w}); }
  });
}
function updateCompanions(dt){
  const rain = weatherKind === 'rain';
  for (const c of companions){
    if (c.kind === 'umbrella'){ c.o.visible = rain; continue; }
    if (c.kind !== 'dog') continue;
    const g = c.w.g, ry = g.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
    c.o.visible = g.visible; if (!g.visible) continue;
    const want = new THREE.Vector3(g.position.x - fx*1.1 - fz*0.6, 0, g.position.z - fz*1.1 + fx*0.6), moved = c.o.position.distanceTo(want);
    c.o.position.lerp(want, 1 - Math.exp(-dt*6)); c.o.rotation.y = ry;
    const s = moved > 0.02 ? Math.sin(T*14 + c.w.t)*0.7 : 0; c.legs.forEach((l, k) => l.rotation.x = (k === 0 || k === 3) ? s : -s);
  }
}

/* ---------- Start ---------- */
let webgl = typeof THREE !== 'undefined';
if (webgl){ try { initWorld(); } catch(e){ webgl = false; } }
if (!webgl){
  const d = document.createElement('div'); d.className = 'nogl';
  d.innerHTML = `<div><p>Start a Business needs 3D graphics (WebGL), which this browser or device didn’t provide.</p><p style="margin-top:12px">Try a recent version of Chrome, Edge, Firefox or Safari, or another device.</p></div>`;
  document.body.appendChild(d);
} else {
  rebuildBusiness(); render(); loadModels();
  if (!DB.game || (!isTy(DB.game) && DB.game.status !== 'playing')) showStart();
  requestAnimationFrame(t => { last = t; frame(t); });
}
window.__town = {tapShelf, inTargets:() => inTargets, nearTarget:() => nearTarget, bayTags:() => bayTags, camera:() => camera, city:() => ({npcs, sitters, DOORS, weatherKind, lampGlows, skyline, setDay:v => { dayT = v; }, setWeather}), cam:() => ({yaw:camYaw, pitch:camPitch, pos:camera.position.clone()}), DB:() => DB, runMonth, doRun, hideModal, sam:() => sam, stock:() => stock, sendSam, market:() => ({marketSlot, iKind, pushing, trip:mktTrip()}), enterMarket, showShelf, showCheckout, errand:() => errand, startErrand, finishErrand, errandAct, shopSlot, fixHazard, showStart, showNewCo, useSlot, showRescue, showYear, showMilestone, doUpgrade, live:() => live, setSpeed, skipLive, answerMoment, showMoment, chooseEvent:answerEvent, startGame, openPanel, closePanel, openLesson, openStation, showEvent, showResult, showSetup, player:() => player, targets, MODELS, tryModelFile, slots:() => ({bldgs, bizSlot, people, trees, props}),
  interior:() => ({inside, iRoom, iPeople, iDyn, inTargets, iBounds, iObstacles}), enterInterior, exitInterior, streetPlaced, interact, near:() => nearTarget, traffic:() => ({cars, occupied, busDwell}), stepCity:(n, dt) => { for (let i = 0; i < n; i++){ T += dt; updateWalkers(dt); updateTraffic(dt); updateCompanions(dt); } }, view:(x, z, yaw, pitch, zm) => { player.position.set(x, 0, z); camYaw = yaw; camPitch = pitch; zoom = zm; camManual = T + 1e6; }, city4:() => ({parkOn, parkGroup, billboard, construction, foodTruck, skyModels, companions})};
})();
