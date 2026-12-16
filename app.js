{
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fx = (n, d = 0) => Number(n).toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
const pct = n => Math.round(n * 100) + '%';
const rpct = n => n > .99 ? '>99%' : n < .01 ? '<1%' : pct(n);
function rng(seed){ let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r){ let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const sdev = (a, m = mean(a)) => Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
function slope(a){ const n = a.length, mx = (n - 1) / 2, my = mean(a); let nu = 0, de = 0; a.forEach((y, i) => { nu += (i - mx) * (y - my); de += (i - mx) ** 2; }); return nu / de; }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const PL = {db: 'Databricks', pf: 'Foundry', c3: 'C3 AI'};
const ORD = ['db', 'pf', 'c3'];

/* ---------- span chart (hero) ---------- */
const STAGES = [
  {n: 'Raw data', l: 'Raw data at scale'},
  {n: 'Pipelines', l: 'Pipelines and integration'},
  {n: 'Entity model', l: 'Business entity model (the “ontology”)'},
  {n: 'Models & AI', l: 'Models, ML and agents'},
  {n: 'Decide & act', l: 'Decisions, actions and write-back'},
  {n: 'Packaged app', l: 'Packaged domain applications'}
];
const SPAN = {db: [3, 3, 1.5, 3, 1, .5], pf: [1.5, 3, 3, 2, 3, 1], c3: [1, 2, 2.5, 2.5, 2, 3]};
const SPANTXT = {
  db: [
    'Home turf. Open Delta and Iceberg tables sit in your own cloud storage, with elastic Spark and Photon compute billed per use and Unity Catalog governing all of it.',
    'Lakeflow Connect, Auto Loader, declarative pipelines and Jobs, in code or the Lakeflow Designer visual tool.',
    'Unity Catalog metric views plus Genie Ontology (announced June 2026), a context graph of terms and KPIs that keeps BI and agents answering correctly. It’s read-oriented.',
    'Notebooks, MLflow, feature tables, Model Serving and Agent Bricks. It’s built for data scientists running hundreds of experiments.',
    'Possible but not native. Databricks Apps and Lakebase (managed Postgres) let you build the approval screen and the write-back yourself.',
    'Solution Accelerators are notebooks and reference code, not finished applications.'
  ],
  pf: [
    'Runs Spark-based transforms on managed storage and can read and write Iceberg. It often works over tables that stay in a lakehouse rather than copying petabytes in.',
    'Data Connection plus Pipeline Builder (low-code) or Code Repositories. Every dataset gets lineage and branching.',
    'The Ontology is the product: object types, links and actions that people and agents operate through, with security down to individual properties.',
    'Code Workspaces and model assets bind any model to the Ontology. AIP Logic, Chatbot Studio and AIP Analyst ground LLMs in ontology objects.',
    'Core strength. Actions write decisions back to source systems with validation, permissions and audit. AIP agents propose and people approve.',
    'Templates and partner offerings exist, but most deployments are built by Palantir engineers or the customer’s own builders.'
  ],
  c3: [
    'Not a general-purpose data lake. It persists what its applications need and federates to the underlying stores.',
    'Source data lands in canonical Types and is transformed into application Types. Capable, but shaped around the app’s data model.',
    'The C3 Type System: every entity (asset, sensor, work order) is a Type that application code is written against. C3 now markets it as an ontology graph.',
    'Prebuilt, domain-tuned model pipelines (anomaly detection, failure prediction, inventory optimization) plus C3 Generative AI and agentic process automation.',
    'Apps ship alert, case and work-order workflows for their domain. New kinds of action are developer work, which C3 Code aims to speed up.',
    'Core strength: 40+ application packages, including Reliability, Readiness, Inventory Optimization, Supply Network Risk and anti-money-laundering. C3 Code (2026) generates new ones from plain language.'
  ]
};
const lvl = v => v >= 3 ? 'Core strength' : v >= 2 ? 'Strong' : v >= 1.5 ? 'Partial' : 'Thin, build it yourself';
let spanSel = 2;
function renderSpan(){
  let h = '<div class="cell" style="--r:1;--c:1"></div>';
  STAGES.forEach((s, i) => { h += `<button class="cell sh" data-i="${i}" style="--r:1;--c:${i + 2}" aria-pressed="${i === spanSel}">${s.n}</button>`; });
  ORD.forEach((p, j) => {
    h += `<div class="cell pl ${p}" style="--r:${j + 2};--c:1">${PL[p]}</div>`;
    SPAN[p].forEach((v, i) => {
      h += `<button class="cell sc ${p}${i === spanSel ? ' on' : ''}${i === 0 ? ' f' : ''}${i === 5 ? ' l' : ''}" data-i="${i}" style="--r:${j + 2};--c:${i + 2};--v:${v / 3}" aria-label="${PL[p]}, ${esc(STAGES[i].l)}: ${lvl(v)}"><span class="bar"></span></button>`;
    });
  });
  $('#span').innerHTML = h;
  $('#spanNote').innerHTML = `<h3>${esc(STAGES[spanSel].l)}</h3><div class="sn">` + ORD.map(p => `<div class="${p}"><b>${PL[p]}</b><span class="lv">${lvl(SPAN[p][spanSel])}</span><p>${esc(SPANTXT[p][spanSel])}</p></div>`).join('') + '</div>';
}
$('#span').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; spanSel = +b.dataset.i; renderSpan(); });

/* ---------- mental model strips ---------- */
const MODELS = {
  db: {meta: 'The engine room', you: 'Data engineers, data scientists and a hard data problem.', it: 'Elastic compute over open storage, governance, and ML and agent tooling.', users: 'Data engineers, data scientists, SQL analysts. Business users through Genie and dashboards.', price: 'Consumption: Databricks units (DBUs) on top of your own cloud bill.', when: 'The hard part is volume, variety or experimentation.', blocks: ['Delta Lake / Iceberg', 'Unity Catalog', 'Lakeflow', 'SQL warehouses', 'Notebooks', 'MLflow', 'Agent Bricks', 'Genie', 'Databricks Apps', 'Lakebase', 'Delta Sharing']},
  pf: {meta: 'The operating picture', you: 'Messy operational systems and people who make decisions.', it: 'Integration, an Ontology of your operation, apps people act through, write-back, and AIP agents.', users: 'Operators, planners and analysts use it. Palantir or in-house builders build on it.', price: 'Enterprise agreements, usually platform-wide rather than per use case.', when: 'The hard part is turning many systems into one live picture and acting on it.', blocks: ['Data Connection', 'Pipeline Builder', 'Code Repositories', 'Ontology Manager', 'Actions', 'Workshop', 'OSDK', 'AIP Logic', 'AIP Analyst', 'Chatbot Studio', 'Ontology MCP']},
  c3: {meta: 'The application factory', you: 'A known, high-value problem such as asset reliability, inventory or fraud.', it: 'A prebuilt application with its data model, tuned models and workflow, or C3 Code to generate a new one.', users: 'Domain operators such as reliability engineers and planners use it. C3 or partner developers build it.', price: 'Platform and application subscriptions, shifting to usage-based pricing with C3 Code in 2026.', when: 'Your problem matches an application C3 already sells.', blocks: ['C3 Agentic AI Platform', 'Type System', 'C3 AI Studio', 'C3 Code', '40+ applications', 'C3 Generative AI', 'Agentic Process Automation']}
};
$('#strips').innerHTML = ORD.map(p => { const m = MODELS[p]; return `<div class="strip ${p}"><div><p class="nm">${PL[p]}</p><p class="meta">${m.meta}</p><div class="chips">${m.blocks.map(b => `<span>${b}</span>`).join('')}</div></div><dl><dt>You bring</dt><dd>${m.you}</dd><dt>It brings</dt><dd>${m.it}</dd><dt>Who uses it</dt><dd>${m.users}</dd><dt>How it’s priced</dt><dd>${m.price}</dd><dt>Reach for it when</dt><dd>${m.when}</dd></dl></div>`; }).join('');

/* ---------- vocabulary ---------- */
const VOCAB = [
  ['Business entities', 'Unity Catalog tables and metric views, Genie Ontology', 'Ontology object types and link types', 'Types (C3 Type System)'],
  ['Data pipelines', 'Lakeflow Connect, declarative pipelines, Jobs', 'Data Connection, Pipeline Builder, Code Repositories', 'Canonical types → transforms → application types'],
  ['Data science workspace', 'Notebooks', 'Code Workspaces (JupyterLab, VS Code)', 'C3 AI Studio'],
  ['Model lifecycle', 'MLflow, Model Serving', 'Model assets and modeling objectives', 'ML pipelines inside the platform'],
  ['LLM agents', 'Agent Bricks, Genie Agents', 'AIP Logic, Chatbot Studio, Automate', 'C3 Generative AI, Agentic Process Automation'],
  ['User-facing apps', 'AI/BI dashboards, Databricks Apps', 'Workshop, Slate, OSDK apps', 'Prebuilt C3 apps, C3 Code-generated apps'],
  ['Write-back and transactions', 'Lakebase (Postgres) plus your app code', 'Actions, with webhooks to source systems', 'Application workflows (cases, work orders)'],
  ['Governance', 'Unity Catalog grants, attribute-based policies, lineage', 'Markings, granular policies, lineage, branching', 'Access control on Types and applications']
];
$('#vocabBody').innerHTML = VOCAB.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');

/* ---------- venn ---------- */
const VENN = {
  db: {t: 'Databricks only', l: ['Open lakehouse', 'at scale'], d: 'Open storage formats in your own cloud account, elastic compute billed per use, and a code-first home for data scientists. Neither Foundry nor C3 is trying to be your cheapest petabyte.'},
  pf: {t: 'Foundry only', l: ['Actions and', 'write-back'], d: 'Ontology Actions: governed, audited changes that write back to source systems behind human approval, set up as configuration. The other two get there only by building an app.'},
  c3: {t: 'C3 AI only', l: ['Prebuilt', 'domain apps'], d: 'Finished applications for known problems (reliability, readiness, inventory, supply risk, anti-money-laundering) with the data model, models and workflow included.'},
  dbpf: {t: 'Databricks and Foundry', l: ['Spark', 'pipelines'], d: 'Both run Spark pipelines with lineage over large integrated datasets. The two companies announced a partnership in 2025, and Foundry can work over tables that stay in Databricks.'},
  dbc3: {t: 'Databricks and C3 AI', l: ['Model', 'training'], d: 'Both train, deploy and monitor ML models on enterprise data, including time series. C3 packages the models inside apps; Databricks leaves them open.'},
  pfc3: {t: 'Foundry and C3 AI', l: ['Entity model', '+ ops apps'], d: 'Both model the enterprise as entities and relationships (the Ontology vs the Type System) and put operational apps on top. Foundry is tuned for building and acting, C3 for shipping prebuilt apps.'},
  all: {t: 'All three', l: ['Data, ML,', 'agents'], d: 'Governed data, ML, LLM agents and natural-language Q&A. In 2026 all three also use the word “ontology”. The overlap here is real and still growing.'}
};
let vennSel = 'all';
function drawVenn(){
  const svg = $('#venn'), W = Math.max(300, Math.min(svg.clientWidth || 600, 680)), r = W * .25;
  const cy = r + 12, cdb = [W * .38, cy], cpf = [W * .62, cy], cc3 = [W * .5, cy + r * .95], H = cc3[1] + r + 12;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const pos = {db: [cdb[0] - r * .5, cy - r * .1], pf: [cpf[0] + r * .5, cy - r * .1], c3: [W / 2, cc3[1] + r * .52], dbpf: [W / 2, cy - r * .5], dbc3: [cdb[0] - r * .08, cy + r * .66], pfc3: [cpf[0] + r * .08, cy + r * .66], all: [W / 2, cy + r * .3]};
  const circ = (c, k) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="var(--${k})" fill-opacity=".16" stroke="var(--${k})" stroke-width="2"/>`;
  let h = circ(cdb, 'db') + circ(cpf, 'pf') + circ(cc3, 'c3');
  h += `<text class="nm" x="${cdb[0] - r * .45}" y="${cy - r * .6}" text-anchor="middle" style="fill:var(--db)">Databricks</text>`;
  h += `<text class="nm" x="${cpf[0] + r * .45}" y="${cy - r * .6}" text-anchor="middle" style="fill:var(--pf)">Foundry</text>`;
  h += `<text class="nm" x="${W / 2}" y="${cc3[1] + r * .88}" text-anchor="middle" style="fill:var(--c3)">C3 AI</text>`;
  Object.entries(pos).forEach(([k, p]) => {
    h += `<circle class="hit${k === vennSel ? ' on' : ''}" data-k="${k}" cx="${p[0]}" cy="${p[1]}" r="${Math.max(24, r * .3)}" tabindex="0" role="button" aria-label="${VENN[k].t}"/>`;
    h += `<text x="${p[0]}" y="${p[1] - 3}" text-anchor="middle">${VENN[k].l[0]}</text><text x="${p[0]}" y="${p[1] + 13}" text-anchor="middle">${VENN[k].l[1]}</text>`;
  });
  svg.innerHTML = h;
  $('#vennNote').innerHTML = `<h3>${VENN[vennSel].t}</h3><p>${VENN[vennSel].d}</p>`;
}
$('#venn').addEventListener('click', e => { const k = e.target.dataset?.k; if (k) { vennSel = k; drawVenn(); } });
$('#venn').addEventListener('keydown', e => { const k = e.target.dataset?.k; if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); vennSel = k; drawVenn(); $(`#venn [data-k="${k}"]`)?.focus(); } });
let vennW = 0;
const vennRO = new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if (w !== vennW) { vennW = w; drawVenn(); } }); vennRO.observe($('#overlap .wrap'));

/* ======================================================================
   DATASET A: fleet telemetry (C3 AI sweet spot)
   ====================================================================== */
const F = (() => {
  const r = rng(42), D = 90, t0 = Date.UTC(2026, 8, 17);
  const day = i => new Date(t0 + i * 864e5).toISOString().slice(0, 10);
  const tails = Array.from({length: 12}, (_, i) => 'R-' + (101 + i));
  const comps = [
    {id: 'HYD', n: 'Hydraulic pump', part: 'HP-2210', vb: .42, tb: 71},
    {id: 'FBP', n: 'Fuel boost pump', part: 'FB-0418', vb: .31, tb: 58},
    {id: 'APU', n: 'APU starter-generator', part: 'SG-7731', vb: .55, tb: 88}
  ];
  const deg = {'R-104|HYD': {s: 56, k: .0035, mode: 'Bearing wear'}, 'R-109|APU': {s: 66, k: .0045, mode: 'Brush and commutator wear'}, 'R-111|FBP': {s: 74, k: .0035, mode: 'Impeller cavitation'}};
  const S = [], sensor = [];
  tails.forEach(t => comps.forEach(c => {
    const d = deg[t + '|' + c.id], v = [], tp = [];
    for (let i = 0; i < D; i++) {
      const x = d && i > d.s ? d.k * Math.pow(i - d.s, 1.35) : 0;
      v.push(c.vb * (1 + .035 * gauss(r) + x)); tp.push(c.tb * (1 + .012 * gauss(r) + x * .25));
      sensor.push([t, c.id, day(i), v[i].toFixed(3), tp[i].toFixed(1)]);
    }
    const b = v.slice(0, 60), m = mean(b), sd = sdev(b, m), rec = mean(v.slice(-7)), sl = slope(v.slice(-14)), thr = m * 1.4, z = (rec - m) / sd;
    S.push({t, c, v, tp, d, base: m, sd, rec, z, sl, thr, risk: 1 / (1 + Math.exp(-(z - 3) * 1.2)), days: rec >= thr ? 0 : (z > 2 && sl > 0 && (thr - rec) / sl < 90 ? Math.round((thr - rec) / sl) : null)});
  }));
  S.sort((a, b) => b.risk - a.risk);
  const hours = tails.map(t => { const h = Math.round(520 + 240 * r()); return [t, h, Math.round(h / 1.6)]; });
  const mlog = [
    ['2025-03-11', 'R-102', 'HYD', 'Removed', 'HP-2210', 'Bearing wear, high vibration'],
    ['2025-04-27', 'R-107', 'APU', 'Removed', 'SG-7731', 'Brush wear'],
    ['2025-06-02', 'R-110', 'FBP', 'Removed', 'FB-0418', 'Low output pressure'],
    ['2025-07-19', 'R-101', 'HYD', 'Inspected', '', 'No fault found'],
    ['2025-08-30', 'R-105', 'APU', 'Removed', 'SG-7731', 'Commutator arcing'],
    ['2025-10-14', 'R-112', 'HYD', 'Removed', 'HP-2210', 'Bearing wear'],
    ['2025-11-22', 'R-103', 'FBP', 'Removed', 'FB-0418', 'Impeller cavitation'],
    ['2026-01-09', 'R-108', 'APU', 'Removed', 'SG-7731', 'Brush wear'],
    ['2026-02-17', 'R-106', 'HYD', 'Inspected', '', 'Seal seep, monitored'],
    ['2026-03-28', 'R-104', 'FBP', 'Removed', 'FB-0418', 'Low output pressure'],
    ['2026-05-05', 'R-111', 'HYD', 'Removed', 'HP-2210', 'Bearing wear'],
    ['2026-06-21', 'R-102', 'APU', 'Removed', 'SG-7731', 'Brush wear'],
    ['2026-07-30', 'R-109', 'HYD', 'Inspected', '', 'No fault found'],
    ['2026-08-26', 'R-107', 'FBP', 'Removed', 'FB-0418', 'Impeller cavitation']
  ];
  const stock = [['HP-2210', 'Depot A', 0], ['HP-2210', 'Depot B', 2], ['FB-0418', 'Depot A', 0], ['FB-0418', 'Depot C', 1], ['SG-7731', 'Depot A', 1], ['SG-7731', 'Depot B', 0]];
  const tables = [
    {n: 'sensor_daily', cols: ['tail', 'component', 'day', 'vib_rms_g', 'oil_temp_c'], rows: sensor, num: [3, 4]},
    {n: 'maintenance_log', cols: ['date', 'tail', 'component', 'action', 'part_no', 'reason'], rows: mlog},
    {n: 'flight_hours', cols: ['tail', 'hours_90d', 'cycles_90d'], rows: hours, num: [1, 2]},
    {n: 'parts_stock', cols: ['part_no', 'depot', 'on_hand'], rows: stock, num: [2]}
  ];
  const parts = p => stock.filter(s => s[0] === p && s[2] > 0).map(s => `${s[2]} at ${s[1]}`).join(', ') || 'None in stock';
  const removals = c => mlog.filter(m => m[2] === c && m[3] === 'Removed');
  const flagged = S.filter(s => s.risk >= .3);
  return {D, day, tails, comps, S, tables, parts, removals, mlog, flagged};
})();
const daysTxt = s => s.days === 0 ? 'At threshold now' : s.days == null ? 'Stable' : `About ${s.days} days`;

/* ======================================================================
   DATASET B: storm logistics (Foundry sweet spot)
   ====================================================================== */
const ST = (() => {
  const N = {
    W1: {n: 'Inland DC', x: .07, y: .30, w: 1}, W2: {n: 'Port DC', x: .08, y: .86, w: 1}, W3: {n: 'North depot', x: .40, y: .07, w: 1},
    S1: {n: 'Millbrook High', x: .29, y: .34}, S2: {n: 'Cedar Rec Center', x: .66, y: .10}, S3: {n: 'Lakeview Church', x: .52, y: .50},
    S4: {n: 'Bayside Elementary', x: .76, y: .76}, S5: {n: 'Marsh Point Arena', x: .94, y: .50}, S6: {n: 'Harbor Civic Center', x: .33, y: .86},
    S7: {n: 'Fairgrounds', x: .84, y: .22}, S8: {n: 'Pine Hollow Middle', x: .56, y: .95}
  };
  const E = [['R1', 'W1', 'S1', 18], ['R2', 'S1', 'S3', 22], ['R3', 'W3', 'S2', 20], ['R4', 'S2', 'S7', 25], ['R5', 'S3', 'S7', 30], ['R6', 'S3', 'S5', 40], ['R7', 'W2', 'S6', 15], ['R8', 'S6', 'S4', 35, 'Causeway'], ['R9', 'S4', 'S5', 25], ['R10', 'S3', 'S4', 45], ['R11', 'S4', 'S8', 20], ['R12', 'S6', 'S8', 55], ['R13', 'W3', 'S1', 30]];
  const SH = {S1: [380, 610, 700], S2: [210, 420, 380], S3: [260, 240, 340], S4: [520, 260, 300], S5: [640, 520, 600], S6: [450, 900, 950], S7: [300, 330, 300], S8: [420, 0, 0]};
  const WH = {W1: 4200, W2: 6800, W3: 2500};
  const TR = [['T-01', 'W1', 900, 'Available'], ['T-02', 'W2', 900, 'En route'], ['T-03', 'W2', 900, 'Available'], ['T-04', 'W1', 900, 'En route'], ['T-05', 'W2', 900, 'En route'], ['T-06', 'W2', 900, 'Available'], ['T-07', 'W3', 700, 'En route'], ['T-08', 'W3', 700, 'Available'], ['T-09', 'W1', 900, 'Available']];
  const SP = [['SH-1', 'T-02', 'W2', 'S4', ['R7', 'R8'], 800, 40], ['SH-2', 'T-05', 'W2', 'S5', ['R7', 'R8', 'R9'], 900, 70], ['SH-3', 'T-07', 'W3', 'S7', ['R3', 'R4'], 600, 30], ['SH-4', 'T-04', 'W1', 'S3', ['R1', 'R2'], 500, 25]];
  function dijk(a, b, closed){
    const dist = {[a]: 0}, prev = {}, done = new Set();
    while (true) {
      let u = null; Object.keys(dist).forEach(k => { if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k; });
      if (u === null) return null; if (u === b) break; done.add(u);
      E.forEach(([id, x, y, m]) => { if (closed.has(id)) return; const v = x === u ? y : y === u ? x : null; if (v && !done.has(v) && (dist[v] === undefined || dist[u] + m < dist[v])) { dist[v] = dist[u] + m; prev[v] = [u, id]; } });
    }
    const nodes = [b], edges = []; let c = b; while (prev[c]) { edges.unshift(prev[c][1]); c = prev[c][0]; nodes.unshift(c); }
    return {min: dist[b], nodes, edges};
  }
  function compute(ev){
    const closed = new Set(ev.e1 ? ['R8'] : []), down = new Set(ev.e3 ? ['T-04'] : []);
    const ships = SP.map(([id, tr, from, to, route, pay, eta]) => { const blk = route.some(e => closed.has(e)), dn = down.has(tr); return {id, tr, from, to, route, pay, eta, ok: !blk && !dn, why: dn ? 'Truck down' : blk ? 'Route closed' : 'On schedule', delay: dn ? .99 : blk ? .97 : (eta > 60 ? .12 : .05)}; });
    const shel = Object.entries(SH).filter(([id]) => id !== 'S8' || ev.e2).map(([id, [pop, w, m]]) => {
      const base = Math.min(w, m), inb = ships.filter(s => s.to === id && s.ok).reduce((a, s) => a + s.pay, 0);
      const hrs = (base + inb) / pop * 24;
      return {id, n: N[id].n, pop, w, m, base, inb, hrs, p: 1 / (1 + Math.exp((hrs - 24) / 4)), blocked: ships.filter(s => s.to === id && !s.ok)};
    }).sort((a, b) => a.hrs - b.hrs);
    const stock = {...WH}, avail = TR.filter(t => t[3] === 'Available').map(t => ({id: t[0], at: t[1], cap: t[2]}));
    const props = []; let k = 1;
    shel.filter(s => s.hrs < 24).forEach(s => {
      let def = s.pop * 2 - (s.base + s.inb);
      s.blocked.forEach(b => { if (down.has(b.tr)) return; const p = dijk(b.from, s.id, closed); if (p) { props.push({id: 'P' + k++, kind: 'Reroute', ship: b.id, truck: b.tr, from: b.from, to: s.id, min: p.min, edges: p.edges, nodes: p.nodes, pay: b.pay}); def -= b.pay; } });
      while (def > 0) {
        let best = null;
        avail.forEach(t => { if (stock[t.at] <= 0) return; const p = dijk(t.at, s.id, closed); if (p && (!best || p.min < best.p.min)) best = {t, p}; });
        if (!best) break;
        const pay = Math.min(Math.ceil(def / 10) * 10, best.t.cap, stock[best.t.at]);
        stock[best.t.at] -= pay; def -= pay; avail.splice(avail.indexOf(best.t), 1);
        props.push({id: 'P' + k++, kind: 'Dispatch', truck: best.t.id, from: best.t.at, to: s.id, min: best.p.min, edges: best.p.edges, nodes: best.p.nodes, pay});
      }
    });
    props.forEach(p => { const s = shel.find(x => x.id === p.to); p.after = (s.base + s.inb + props.filter(q => q.to === p.to).reduce((a, q) => a + q.pay, 0)) / s.pop * 24; });
    return {closed, down, ships, shel, props};
  }
  const tables = [
    {n: 'warehouses', cols: ['id', 'name', 'stock_person_days'], rows: Object.entries(WH).map(([k, v]) => [k, N[k].n, v]), num: [2]},
    {n: 'shelters', cols: ['id', 'name', 'population', 'water_pd', 'meals_pd', 'status'], rows: Object.entries(SH).map(([k, v]) => [k, N[k].n, v[0], v[1], v[2], k === 'S8' ? 'Standby' : 'Open']), num: [2, 3, 4]},
    {n: 'trucks', cols: ['id', 'base', 'capacity_pd', 'status'], rows: TR, num: [2]},
    {n: 'routes', cols: ['id', 'from', 'to', 'minutes', 'name'], rows: E.map(e => [e[0], e[1], e[2], e[3], e[4] || '']), num: [3]},
    {n: 'shipments', cols: ['id', 'truck', 'from', 'to', 'route', 'payload_pd', 'eta_min'], rows: SP.map(s => [s[0], s[1], s[2], s[3], s[4].join('+'), s[5], s[6]]), num: [5, 6]}
  ];
  return {N, E, SH, WH, TR, SP, compute, tables};
})();
const hrsTxt = h => h >= 99 ? '99+ h' : fx(h, 1) + ' h';

/* ======================================================================
   DATASET C: county crop yield (Databricks sweet spot)
   ====================================================================== */
const CR = (() => {
  const r = rng(11);
  const names = ['Adair', 'Benton', 'Calloway', 'Dunmore', 'Elkhorn', 'Fairview', 'Glenwood', 'Hadley', 'Ironton', 'Jasper', 'Kettle', 'Linden', 'Marlow', 'Norwood', 'Oakley', 'Pawnee', 'Quarry', 'Redfield', 'Sutter', 'Tilden', 'Upland', 'Vernon', 'Wabash', 'Yarrow', 'Zephyr', 'Ashby', 'Brandt', 'Clover', 'Dover', 'Easton'];
  const cs = names.map((n, i) => ({n, col: i % 6, row: Math.floor(i / 6), soil: Math.round(40 + 55 * r()), irr: Math.round(r() < .3 ? 20 + 40 * r() : 8 * r())}));
  const truth = (ndvi, pr, gdd, soil, irr) => 158 + 240 * (ndvi - .65) + .32 * (soil - 65) + .25 * irr + .12 * (pr - 95) - .0075 * (pr - 95) ** 2 * (1 - irr / 75) + .015 * (gdd - 2750) - .00009 * (gdd - 2750) ** 2;
  const rows = [];
  for (let y = 2016; y <= 2026; y++) {
    const pS = y === 2023 ? -38 : 14 * gauss(r), gS = y === 2023 ? 170 : 90 * gauss(r);
    cs.forEach(c => {
      const pr = Math.max(25, 95 + pS + 16 * gauss(r)), gdd = 2750 + gS + 60 * gauss(r);
      const ndvi = clamp(.64 + .028 * gauss(r) + .0011 * (c.soil - 65) + .0008 * (pr - 95) * (1 - c.irr / 80), .45, .9);
      const yv = truth(ndvi, pr, gdd, c.soil, c.irr) + 5 * gauss(r);
      rows.push({county: c.n, season: y, ndvi: +ndvi.toFixed(3), pr: Math.round(pr), gdd: Math.round(gdd), soil: c.soil, irr: c.irr, y: y < 2026 ? Math.round(yv * 10) / 10 : null});
    });
  }
  const FEATS = [{k: 'ndvi', n: 'Peak NDVI (greenness)'}, {k: 'pr', n: 'July rainfall'}, {k: 'gdd', n: 'Growing degree days'}, {k: 'soil', n: 'Soil quality index'}, {k: 'irr', n: 'Share irrigated'}];
  const train = rows.filter(x => x.season <= 2024), test = rows.filter(x => x.season === 2025), now = rows.filter(x => x.season === 2026);
  function solve(A, b){
    const n = b.length, M = A.map((row, i) => [...row, b[i]]);
    for (let i = 0; i < n; i++) {
      let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
      [M[i], M[p]] = [M[p], M[i]];
      for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; }
    }
    const x = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / M[i][i]; }
    return x;
  }
  function fit(feats, kind){
    const mu = {}, sd = {}; feats.forEach(f => { const a = train.map(x => x[f]); mu[f] = mean(a); sd[f] = sdev(a) || 1; });
    const des = x => { const z = feats.map(f => (x[f] - mu[f]) / sd[f]), v = [1, ...z]; if (kind === 'nl') { z.forEach(a => v.push(a * a)); for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) v.push(z[i] * z[j]); } return v; };
    const X = train.map(des), p = X[0].length, A = Array.from({length: p}, () => Array(p).fill(0)), b = Array(p).fill(0);
    X.forEach((xr, i) => { for (let a = 0; a < p; a++) { b[a] += xr[a] * train[i].y; for (let c = 0; c < p; c++) A[a][c] += xr[a] * xr[c]; } });
    for (let a = 1; a < p; a++) A[a][a] += .5;
    const w = solve(A, b), pred = x => des(x).reduce((s, v, i) => s + v * w[i], 0);
    const rmse = Math.sqrt(mean(test.map(x => (pred(x) - x.y) ** 2)));
    return {pred, rmse, params: p};
  }
  const imagery = [
    ['S2_T15TVG_20260712', '2026-07-12', 4, 's3://ag-imagery/sentinel2/2026/07/12/T15TVG.tif'],
    ['S2_T15TVH_20260712', '2026-07-12', 11, 's3://ag-imagery/sentinel2/2026/07/12/T15TVH.tif'],
    ['S2_T15TWG_20260717', '2026-07-17', 2, 's3://ag-imagery/sentinel2/2026/07/17/T15TWG.tif'],
    ['S2_T15TWH_20260717', '2026-07-17', 38, 's3://ag-imagery/sentinel2/2026/07/17/T15TWH.tif'],
    ['S2_T15TVG_20260722', '2026-07-22', 0, 's3://ag-imagery/sentinel2/2026/07/22/T15TVG.tif'],
    ['S2_T15TVH_20260722', '2026-07-22', 6, 's3://ag-imagery/sentinel2/2026/07/22/T15TVH.tif']
  ];
  const tables = [
    {n: 'county_features', cols: ['county', 'season', 'ndvi_peak', 'july_precip_mm', 'gdd', 'soil_idx', 'irrigated_pct', 'yield_bu_ac'], rows: rows.map(x => [x.county, x.season, x.ndvi, x.pr, x.gdd, x.soil, x.irr, x.y == null ? '' : x.y]), num: [2, 3, 4, 5, 6, 7]},
    {n: 'imagery_manifest', cols: ['tile_id', 'acquired', 'cloud_pct', 'path'], rows: imagery, num: [2]}
  ];
  return {cs, rows, FEATS, train, test, now, fit, tables};
})();

/* ======================================================================
   LAB STATE
   ====================================================================== */
const st = {
  sc: 'fleet', pl: 'c3', step: 0, tbl: 0, seen: {},
  fsel: 0, cases: {}, flog: [],
  ev: {e1: true, e2: false, e3: false}, appr: {}, slog: [], c3send: false,
  feats: {ndvi: true, pr: true, gdd: true, soil: true, irr: true}, kind: 'nl', runs: [], hsel: 0, flags: {},
  ran: {}
};
const addRun = (feats, kind, by) => { const m = CR.fit(feats, kind); st.runs.push({id: st.runs.length + 1, feats, kind, rmse: m.rmse, params: m.params, by}); };
addRun(['ndvi'], 'lin', 'analyst'); addRun(['ndvi', 'pr', 'gdd', 'soil', 'irr'], 'lin', 'analyst');
const champ = () => st.runs.reduce((a, b) => b.rmse < a.rmse ? b : a);

/* ---------- small renderers ---------- */
function codeHTML(src){
  return esc(src).split('\n').map(l => /^\s*(#|\/\/|--)/.test(l) ? `<span class="cm">${l}</span>` : l).join('\n');
}
function cell(key, lang, src, out){
  const done = st.ran[key];
  return `<div class="cellhd"><span class="lang">${lang}</span><button class="run" data-act="run" data-k="${key}">${done ? 'Run again' : 'Run cell'}</button></div><pre class="code">${codeHTML(src)}</pre><div class="out" id="out-${key}"${done ? '' : ' hidden'}>${done ? out() : ''}</div>`;
}
const OUTS = {};
function tbl(cols, rows, num = []){
  return `<div class="scroll"><table class="t"><thead><tr>${cols.map((c, i) => `<th${num.includes(i) ? ' class="n"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td${num.includes(i) ? ' class="n"' : ''}>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function mapping(rows){ return `<div class="mp"><div class="mh"><span>Source field</span><span></span><span>Maps to</span></div>${rows.map(r => `<div class="mr"><span class="mono">${esc(r[0])}</span><span class="ar" aria-label="maps to">→</span><span class="mono tg">${esc(r[1])}</span></div>`).join('')}</div>`; }
function lanes(L){ return `<div class="lanes">${L.map(l => `<div class="lane">${l.map((n, i) => (i ? '<span class="ar" aria-hidden="true">→</span>' : '') + `<div class="nd${n.c ? ' ' + n.c : ''}">${esc(n.n)}${n.s ? `<small>${esc(n.s)}</small>` : ''}</div>`).join('')}</div>`).join('')}</div>`; }
const graph = (g, h) => `<svg class="gph" data-draw="graph" data-g="${g}" data-h="${h}" role="img" aria-label="Object model diagram"></svg>`;

/* ---------- graphs ---------- */
const GRAPHS = {
  fleet: {n: [['Aircraft', .22, 0], ['Component', .78, 0], ['Maint. event', .22, .5], ['Sensor series', .78, .5], ['Depot', .22, 1], ['Part', .78, 1]], e: [[0, 1, 'has'], [1, 3, 'time series'], [1, 2, 'history'], [1, 5, 'uses'], [5, 4, 'stocked at']]},
  storm: {n: [['Warehouse', .22, 0], ['Truck', .78, 0], ['Shipment', .5, .36], ['Route', .22, .72], ['Shelter', .78, .72], ['Shelter roster', .78, 1, 'lock']], e: [[0, 2, 'origin'], [1, 2, 'carries'], [2, 3, 'travels'], [2, 4, 'delivers to'], [4, 5, 'restricted']]},
  crop: {n: [['County', .22, 0], ['Yield forecast', .78, 0], ['Model run', .22, 1], ['Program review', .78, 1]], e: [[0, 1, 'has'], [2, 1, 'produced'], [1, 3, 'can trigger']]}
};
function drawGraph(svg){
  const g = GRAPHS[svg.dataset.g], W = svg.clientWidth || 600, H = +svg.dataset.h, pc = getComputedStyle(svg).getPropertyValue('--pc').trim() || '#fff';
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const P = n => [24 + n[1] * (W - 48), 22 + n[2] * (H - 44)];
  let h = '';
  g.e.forEach(([a, b, l]) => { const p = P(g.n[a]), q = P(g.n[b]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; h += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${pc}" stroke-opacity=".55" stroke-width="2"/><text x="${mx}" y="${my - 6}" text-anchor="middle" fill="#a9c1d9" stroke="#11375c" stroke-width="5" paint-order="stroke">${l}</text>`; });
  g.n.forEach(n => { const [x, y] = P(n), w = n[0].length * 7.4 + 26; h += `<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17" fill="#174470" stroke="${n[3] ? '#ff5c8a' : pc}" stroke-width="2"${n[3] ? ' stroke-dasharray="5 4"' : ''}/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#fff" font-weight="600">${esc(n[0])}</text>`; });
  svg.innerHTML = h;
}

/* ---------- fleet charts ---------- */
function drawLine(svg){
  const s = F.S[+svg.dataset.i], W = svg.clientWidth || 500, H = 190, pc = getComputedStyle(svg).getPropertyValue('--pc').trim() || '#fff';
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const l = 44, rr = 10, t = 12, b = 26, lo = Math.min(...s.v, s.base - 3 * s.sd) * .97, hi = Math.max(...s.v, s.thr) * 1.03;
  const X = i => l + i / (F.D - 1) * (W - l - rr), Y = v => t + (1 - (v - lo) / (hi - lo)) * (H - t - b);
  let h = `<rect x="${l}" y="${Y(s.base + 2 * s.sd)}" width="${W - l - rr}" height="${Y(s.base - 2 * s.sd) - Y(s.base + 2 * s.sd)}" fill="#fff" fill-opacity=".07"/>`;
  h += `<line x1="${l}" x2="${W - rr}" y1="${Y(s.thr)}" y2="${Y(s.thr)}" stroke="#ff5c8a" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - rr}" y="${Y(s.thr) - 5}" text-anchor="end" fill="#ff5c8a">Removal threshold</text>`;
  [lo, (lo + hi) / 2, hi].forEach(v => { h += `<text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#a9c1d9">${v.toFixed(2)}</text>`; });
  h += `<polyline fill="none" stroke="${pc}" stroke-width="2" points="${s.v.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/>`;
  h += `<text x="${l}" y="${H - 6}" fill="#a9c1d9">${F.day(0)}</text><text x="${W - rr}" y="${H - 6}" text-anchor="end" fill="#a9c1d9">${F.day(F.D - 1)}</text>`;
  h += `<text x="${l + 6}" y="${Y(s.base + 2 * s.sd) - 5}" fill="#a9c1d9">Normal band</text>`;
  svg.innerHTML = h;
}
const RAW = (() => { const r = rng(5), s = F.S[0], pts = []; let gaps = 0, dupes = 0, units = 0; for (let i = 55; i < F.D; i++) { const n = r() < .14 ? 0 : 1 + Math.floor(r() * 3); if (!n) gaps++; if (n > 1) dupes += n - 1; for (let k = 0; k < n; k++) { let v = s.v[i] * (1 + .06 * gauss(r)); if (r() < .03) { v *= 9.81; units++; } pts.push([i + r() * .9, v]); } } return {pts, gaps, dupes, units}; })();
function drawRaw(svg){
  const s = F.S[0], W = svg.clientWidth || 500, H = 190, pc = getComputedStyle(svg).getPropertyValue('--pc').trim() || '#fff';
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const l = 44, rr = 10, t = 12, b = 26, d0 = 55, vals = s.v.slice(d0), lo = Math.min(...vals) * .85, hi = Math.max(...vals) * 1.15;
  const X = i => l + (i - d0) / (F.D - 1 - d0) * (W - l - rr), Y = v => t + (1 - (clamp(v, lo, hi) - lo) / (hi - lo)) * (H - t - b);
  let h = '';
  [lo, (lo + hi) / 2, hi].forEach(v => { h += `<text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#a9c1d9">${v.toFixed(2)}</text>`; });
  RAW.pts.forEach(([x, v]) => { const off = v > hi; h += `<circle cx="${X(x).toFixed(1)}" cy="${(off ? t + 3 : Y(v)).toFixed(1)}" r="${off ? 4 : 2.6}" fill="${off ? '#ff5c8a' : '#fff'}" fill-opacity="${off ? 1 : .55}"/>`; });
  h += `<polyline fill="none" stroke="${pc}" stroke-width="2.5" points="${vals.map((v, i) => X(i + d0).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/>`;
  h += `<text x="${l}" y="${H - 6}" fill="#a9c1d9">${F.day(d0)}</text><text x="${W - rr}" y="${H - 6}" text-anchor="end" fill="#a9c1d9">${F.day(F.D - 1)}</text>`;
  svg.innerHTML = h;
}

/* ---------- fleet app ---------- */
function fleetApp(pl){
  const top = F.S.slice(0, 6), i = clamp(st.fsel, 0, 5), s = top[i], key = s.t + s.c.id, idx = F.S.indexOf(s);
  const list = top.map((x, j) => `<button class="li" data-act="fsel" data-i="${j}" aria-pressed="${j === i}"><span><b>${x.t}</b> · ${x.c.n}</span><span class="r${x.risk >= .5 ? ' hi' : ''}">${rpct(x.risk)}</span><span class="small mute">${daysTxt(x)}</span><span class="mb"><i style="width:${x.risk * 100}%"></i></span></button>`).join('');
  const rem = F.removals(s.c.id), mode = s.d ? s.d.mode : 'No dominant failure signature';
  const modeMatch = s.d ? rem.filter(m => m[5].toLowerCase().includes(s.d.mode.split(' ')[0].toLowerCase())).length : 0;
  let extra = '';
  if (pl === 'c3') {
    extra = `<div class="facts"><div>Probable failure mode<b>${mode}</b></div><div>Evidence<b>${s.d ? `${modeMatch} of ${rem.length} past ${s.c.id} removals` : 'Within normal variation'}</b></div></div>`;
    extra += st.cases[key] ? `<div class="log"><div class="ok">Case ${st.cases[key].id} opened ${st.cases[key].at}</div><div>Work order draft ${st.cases[key].wo} · inspect and replace ${s.c.part}</div><div>Part ${s.c.part}: ${F.parts(s.c.part)} · reservation requested</div><div>Assigned to reliability engineering queue</div></div>` : `<button class="btn pri" data-act="case" data-k="${key}">Open case and draft work order</button>`;
  } else {
    const lg = st.flog.filter(x => x.k === key);
    extra = `<div class="facts"><div>AIP summary<b style="font-size:15px;font-weight:400">${s.d ? `Vibration has risen steadily for ${F.D - 1 - s.d.s} days, ${pct(s.rec / s.base - 1)} above this component’s baseline.` : 'Readings are inside the normal band.'}</b></div><div>Linked objects<b style="font-size:15px;font-weight:400">${rem.length} past ${s.c.id} removals · ${s.c.part} stock: ${F.parts(s.c.part)}</b></div></div>`;
    extra += lg.length ? `<div class="log">${lg.map(x => x.lines.map((l, k) => `<div${k ? '' : ' class="ok"'}>${esc(l)}</div>`).join('')).join('')}</div>` : `<button class="btn pri" data-act="insp" data-k="${key}">Action: Schedule inspection</button>`;
  }
  return `<div class="app"><div class="lst" role="group" aria-label="Components ranked by risk">${list}</div><div><h3 style="margin:0">${s.t} · ${s.c.n}</h3><svg class="chart" data-draw="line" data-i="${idx}" role="img" aria-label="Vibration over 90 days"></svg><div class="facts"><div>30-day failure risk<b>${rpct(s.risk)}</b></div><div>Vibration vs baseline<b>${s.rec >= s.base ? '+' : ''}${pct(s.rec / s.base - 1)}</b></div><div>Time to removal threshold<b>${daysTxt(s)}</b></div><div>Part ${s.c.part}<b>${F.parts(s.c.part)}</b></div></div>${extra}</div></div>`;
}

/* ---------- storm views ---------- */
function evToggles(){
  const E = [['e1', 'Causeway (R8) closes'], ['e3', 'Truck T-04 breaks down'], ['e2', 'Pine Hollow Middle opens, 420 people']];
  return `<div class="evs" role="group" aria-label="Inject events">${E.map(([k, l]) => `<button class="ev" data-act="ev" data-k="${k}" aria-pressed="${st.ev[k]}">${l}</button>`).join('')}</div>`;
}
const LBL = {W1: [0, 36, 'middle'], W2: [0, 36, 'middle'], W3: [-24, 5, 'end'], S1: [0, 36, 'middle'], S2: [0, -26, 'middle'], S3: [10, 36, 'end'], S4: [24, 5, 'start'], S5: [17, -26, 'end'], S6: [0, 36, 'middle'], S7: [0, 36, 'middle'], S8: [24, 5, 'start']};
const netSVG = (mode) => `<svg class="net" data-draw="net" data-mode="${mode}" role="img" aria-label="Schematic of warehouses, shelters and routes"></svg>`;
function drawNet(svg){
  const R = ST.compute(st.ev), W = svg.clientWidth || 600, H = Math.round(clamp(W * .6, 260, 420)), mode = svg.dataset.mode, pc = getComputedStyle(svg).getPropertyValue('--pc').trim() || '#8fd3ff';
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const P = id => [26 + ST.N[id].x * (W - 52), 24 + ST.N[id].y * (H - 48)];
  const risk = new Set(R.shel.filter(s => s.hrs < 24).map(s => s.id));
  const showProps = mode === 'props', propEdges = new Set(showProps ? R.props.flatMap(p => p.edges) : []);
  let h = '';
  ST.E.forEach(([id, a, b, m, nm]) => {
    const p = P(a), q = P(b), cl = R.closed.has(id), pe = propEdges.has(id);
    h += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${cl ? '#ff5c8a' : pe ? pc : '#ffffff'}" stroke-opacity="${cl || pe ? 1 : .28}" stroke-width="${pe ? 5 : cl ? 3 : 2}"${cl ? ' stroke-dasharray="7 6"' : ''}/>`;
    if (W >= 520 || cl) { let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (ny > 0) { nx = -nx; ny = -ny; } const f = cl ? .4 : .5; h += `<text x="${(p[0] + (q[0] - p[0]) * f + nx * 10).toFixed(1)}" y="${(p[1] + (q[1] - p[1]) * f + ny * 10 + 4).toFixed(1)}" text-anchor="middle" fill="${cl ? '#ff5c8a' : '#a9c1d9'}" stroke="#0e2a47" stroke-width="5" paint-order="stroke">${cl ? (nm || id) + ' closed' : m + ' min'}</text>`; }
  });
  Object.entries(ST.N).forEach(([id, n]) => {
    const [x, y] = P(id), open = id !== 'S8' || st.ev.e2;
    if (n.w) h += `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="6" fill="#fff"/>`;
    else h += `<circle cx="${x}" cy="${y}" r="17" fill="${open ? '#174470' : '#0e2a47'}" stroke="${risk.has(id) ? '#ff5c8a' : open ? '#a9c1d9' : '#40607f'}" stroke-width="${risk.has(id) ? 4 : 2}"${open ? '' : ' stroke-dasharray="3 3"'}/>`;
    h += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="700" fill="${n.w ? '#0a2540' : open ? '#fff' : '#6b87a3'}">${id}</text>`;
    if (W >= 560) { const [dx, dy, an] = LBL[id]; h += `<text x="${x + dx}" y="${y + dy}" text-anchor="${an}" fill="${open ? '#dce8f4' : '#6b87a3'}" stroke="#0e2a47" stroke-width="4" paint-order="stroke">${esc(n.n)}</text>`; }
  });
  svg.innerHTML = h;
}
function shelterTable(R, withP){
  const cols = ['Shelter', 'People', 'Hours of supply', withP ? 'Stockout risk (24 h)' : 'Status'];
  const rows = R.shel.map(s => [`${s.id} ${s.n}`, fx(s.pop), hrsTxt(s.hrs), withP ? pct(s.p) : (s.hrs < 24 ? 'At risk' : 'OK')]);
  return tbl(cols, rows, [1, 2, 3]);
}
const propLine = p => p.kind === 'Reroute' ? `Reroute ${p.ship} (${p.truck}) ${p.from} → ${p.to} via ${p.nodes.slice(1, -1).join(', ') || 'direct'}` : `Dispatch ${p.truck} ${p.from} → ${p.to} with ${fx(p.pay)} person-days`;
function propsTable(R){
  if (!R.props.length) return '<p class="mute">No shelter is below 24 hours of supply. Toggle an event above.</p>';
  return tbl(['Plan', 'Drive time', 'Shelter after'], R.props.map(p => [propLine(p), p.min + ' min', hrsTxt(p.after)]), [1, 2]);
}
function stormAct(pl){
  const R = ST.compute(st.ev);
  if (!R.props.length) return evToggles() + '<p class="mute">No shelter is below 24 hours of supply right now. Toggle an event above to create work.</p>';
  if (pl === 'pf') {
    const items = R.props.map(p => { const sig = p.id + '|' + propLine(p), a = st.appr[sig]; return `<div class="prop"><div><b>${esc(propLine(p))}</b><div class="k">${p.min} min drive · ${p.to} reaches ${hrsTxt(p.after)} of supply · proposed by AIP</div></div>${a ? `<span class="small" style="color:var(--pc)">Approved ${a}</span>` : `<button class="btn pri" data-act="appr" data-sig="${esc(sig)}" data-txt="${esc(propLine(p))}">Approve</button>`}</div>`; }).join('');
    return evToggles() + `<div class="props">${items}</div>` + (st.slog.length ? `<div class="log">${st.slog.map((l, k) => `<div${l.ok ? ' class="ok"' : ''}>${esc(l.t)}</div>`).join('')}</div>` : '<p class="small mute" style="margin-top:10px">Approving runs the action, updates the Ontology, calls the dispatch system and writes to the audit log.</p>');
  }
  if (pl === 'c3') {
    const items = R.props.map(p => `<div class="prop"><div><b>${esc(propLine(p))}</b><div class="k">Recommendation · confidence ${pct(.78 + (p.min % 7) / 50)} · ${p.to} reaches ${hrsTxt(p.after)}</div></div></div>`).join('');
    return evToggles() + `<div class="props">${items}</div><div style="margin-top:12px"><button class="btn pri" data-act="c3send">Send recommendations to dispatch</button></div>` + (st.c3send ? `<div class="note"><b>No dispatch integration is configured for these Types.</b> To close the loop you’d build a connector to the transport management system, an approval workflow and an audit trail. C3 Code can scaffold these, but they’re a project, not a setting. The interim option is exporting the list for dispatchers to re-key.</div>` : '');
  }
  return '';
}

/* ---------- crop views ---------- */
function expView(pl){
  const best = champ(), skin = {db: ['MLflow experiment', '/Shared/yield-forecast'], pf: ['Code Workspace · JupyterLab', 'models/yield-forecast'], c3: ['C3 AI Studio · ML pipeline runs', 'YieldForecastPipeline']}[pl];
  const short = {ndvi: 'NDVI', pr: 'rain', gdd: 'GDD', soil: 'soil', irr: 'irrig.'};
  const rows = [...st.runs].reverse().map(r => `<tr${r === best ? ' class="best"' : ''}><td>${r.id}${r.by === 'you' ? ' (you)' : ''}</td><td>${r.kind === 'nl' ? 'Non-linear' : 'Linear'}</td><td>${r.feats.map(f => short[f]).join(', ')}</td><td class="n">${r.params}</td><td class="n">${r.rmse.toFixed(2)}</td><td>${r === best ? 'Champion' : ''}</td></tr>`).join('');
  const table = `<div class="scroll"><table class="t"><thead><tr><th>Run</th><th>Model</th><th>Features</th><th class="n">Params</th><th class="n">RMSE bu/ac</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
  return `<div class="exp"><div><h3 style="font-size:17px">Features</h3>${CR.FEATS.map(f => `<label class="opt"><input type="checkbox" id="cf-${f.k}" data-act="feat" data-k="${f.k}"${st.feats[f.k] ? ' checked' : ''}> ${f.n}</label>`).join('')}<h3 style="font-size:17px;margin-top:10px">Model</h3><div class="seg" role="group" aria-label="Model type"><button data-act="kind" data-k="lin" aria-pressed="${st.kind === 'lin'}">Linear</button><button data-act="kind" data-k="nl" aria-pressed="${st.kind === 'nl'}">Non-linear (boosted, simulated)</button></div><button class="btn pri" data-act="train">Train and log run</button><p class="small mute" style="margin-top:8px">Trained on 2016–2024, scored on the held-out 2025 season. The fit is computed live in your browser.</p></div><div><div class="small mute">${skin[0]} · <span class="mono">${skin[1]}</span></div><div class="tw" style="margin-top:6px">${table}</div><p class="small mute" style="margin-top:8px">Lower RMSE is better. The champion feeds the forecast in step 4.</p></div></div>`;
}
function forecastView(pl){
  const m = CR.fit(champ().feats, champ().kind), preds = CR.now.map(x => ({c: x.county, y: m.pred(x)}));
  const i = clamp(st.hsel, 0, 29), c = CR.cs[i], p = preds[i].y, last = CR.test.find(x => x.county === c.n).y, key = c.n;
  const cap = {db: 'AI/BI map on <span class="mono">ag.gold.yield_forecast_2026</span>', pf: 'Workshop · Forecast board (County objects)', c3: 'Generated by C3 Code from “dashboard of 2026 county yield forecasts with drill-down”'}[pl];
  let act = '';
  if (pl === 'pf') act = st.flags[key] ? `<div class="log"><div class="ok">Action flagForReview applied ${st.flags[key]}</div><div>Program review object created for ${esc(key)} · routed to the county office queue</div></div>` : `<button class="btn" data-act="flag" data-k="${esc(key)}">Action: Flag ${esc(key)} for program review</button>`;
  if (pl === 'db') act = `<pre class="code" style="margin-top:10px">${codeHTML(`-- Share the forecast table with a partner, no copy\nCREATE SHARE state_partners;\nALTER SHARE state_partners ADD TABLE ag.gold.yield_forecast_2026;\nGRANT SELECT ON SHARE state_partners TO RECIPIENT extension_office;`)}</pre>`;
  return `<div class="small mute">${cap} · champion run ${champ().id}, RMSE ${champ().rmse.toFixed(2)} bu/ac</div><svg class="hex" data-draw="hex" role="img" aria-label="Hexagon map of 30 counties colored by forecast yield"></svg><div class="facts"><div>County<b>${esc(c.n)}</b></div><div>2026 forecast<b>${p.toFixed(1)} bu/ac</b></div><div>2025 actual<b>${last.toFixed(1)} bu/ac</b></div><div>Change<b>${p >= last ? '+' : ''}${pct(p / last - 1)}</b></div></div>${act}`;
}
function drawHex(svg){
  const m = CR.fit(champ().feats, champ().kind), preds = CR.now.map(x => m.pred(x)), lo = Math.min(...preds), hi = Math.max(...preds);
  const W = svg.clientWidth || 500, R = Math.min(46, W / (6.5 * Math.sqrt(3))), w = Math.sqrt(3) * R, H = 8 * R + 8, ox = (W - 6.5 * w) / 2;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const mix = t => { const a = [27, 74, 119], b = [143, 211, 255]; return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`; };
  let h = '';
  CR.cs.forEach((c, i) => {
    const cx = ox + w / 2 + c.col * w + (c.row % 2 ? w / 2 : 0), cy = R + 4 + c.row * 1.5 * R, t = (preds[i] - lo) / (hi - lo || 1);
    const pts = Array.from({length: 6}, (_, k) => { const a = Math.PI / 180 * (60 * k - 30); return (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1); }).join(' ');
    h += `<polygon class="hx${i === st.hsel ? ' on' : ''}" data-i="${i}" points="${pts}" fill="${mix(t)}" tabindex="0" role="button" aria-label="${c.n}: ${preds[i].toFixed(0)} bushels per acre"/>`;
    const tc = t > .55 ? '#0a2540' : '#fff';
    if (R >= 40) h += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="${tc}">${c.n}</text>`;
    h += `<text x="${cx}" y="${cy + (R >= 40 ? 14 : 5)}" text-anchor="middle" fill="${tc}" font-weight="700">${preds[i].toFixed(0)}</text>`;
  });
  svg.innerHTML = h;
}

/* ======================================================================
   SCENARIOS AND FLOWS
   ====================================================================== */
const fleetTop = () => F.flagged.map(s => [s.t, s.c.id, s.z.toFixed(1), rpct(s.risk), daysTxt(s)]);
const SC = {
  fleet: {
    tab: 'Fleet failure prediction', fit: 'c3', blurb: 'Sensor telemetry from 12 aircraft',
    title: 'Catch failing components before they ground an aircraft',
    brief: 'A regional transport fleet of 12 aircraft streams subsystem telemetry. Maintenance wants failing components flagged two to four weeks early, with evidence and the replacement part already located.',
    obj: ['Rank 36 monitored components by 30-day failure risk', 'Explain each alert with evidence an engineer trusts', 'Turn an alert into a case and work order, with the part located'],
    scale: 'In production this is roughly one reading per second across hundreds of channels per aircraft, or billions of rows a year. The sample is 90 days of daily rollups.',
    flows: {
      c3: [
        {t: 'Map sources onto the app’s data model', crumb: 'C3 AI Readiness · Data integration', h: () => mapping([['sensor_daily.tail', 'Asset (aircraft)'], ['sensor_daily.component', 'Component.componentType'], ['sensor_daily.vib_rms_g, oil_temp_c', 'SensorMeasurementSeries'], ['flight_hours.hours_90d, cycles_90d', 'Asset.utilization'], ['maintenance_log.action, reason', 'FailureEvent (mode, removal)'], ['parts_stock.part_no, depot, on_hand', 'InventoryPosition']]), say: 'C3 AI Readiness, the fleet predictive maintenance app behind the US Air Force’s PANDA system, arrives with its asset hierarchy already defined as Types: aircraft, components, sensors, failures and work orders. Your job is mapping fields onto that model, not designing it.', real: 'Mapping real maintenance-system and sensor-historian feeds still takes weeks of data work. The difference is that you’re filling in a known model instead of inventing one.'},
        {t: 'Normalize the sensor streams', crumb: 'C3 Agentic AI Platform · Time-series normalization', h: () => `<p class="small mute" style="margin:0 0 6px">${F.S[0].t} ${F.S[0].c.n}: raw readings (dots) vs the normalized daily series (line)</p><svg class="chart" data-draw="raw" role="img" aria-label="Raw versus normalized readings"></svg><div class="facts"><div>Days with no reading, filled<b>${RAW.gaps}</b></div><div>Duplicate readings collapsed<b>${RAW.dupes}</b></div><div>Unit mismatches corrected<b>${RAW.units}</b></div><div>Output interval<b>1 day, units in g</b></div></div>`, say: 'Raw readings arrive irregularly, with gaps, duplicates and the odd reading logged in the wrong units (the pink dots pinned to the top). The platform aligns every series to a common interval and unit before any model sees it.', real: 'Time-series normalization is a long-standing C3 platform feature. In a lakehouse you’d write this logic yourself. That’s very doable, but you own it.'},
        {t: 'Run the prebuilt reliability models', crumb: 'C3 AI Readiness · ML pipeline', h: () => lanes([[{n: 'Feature library', s: 'rotating equipment'}, {n: 'Anomaly detection', s: 'per component'}, {n: 'Failure classifier', s: `trained on ${F.mlog.filter(m => m[3] === 'Removed').length} removals`}, {n: 'Risk score and evidence', s: '30-day horizon', c: 'hl'}]]) + `<div class="out">${tbl(['Tail', 'Component', 'Deviation (σ)', 'Risk', 'Time to threshold'], fleetTop(), [2, 3])}<p class="small mute" style="margin-top:8px">36 components scored. ${F.flagged.length} are above the 30% watch line.</p></div>`, say: 'The app ships feature definitions and model pipelines for degradation of rotating equipment. Historical removals in the maintenance log become the training labels.', real: '“Prebuilt” still means tuning. Your engineers set thresholds, acceptable false-alarm rates and which failure modes matter.'},
        {t: 'Work the alert', crumb: 'C3 AI Readiness · Alert queue', h: () => fleetApp('c3'), say: 'Reliability engineers get a ranked alert queue with the evidence behind each alert, then open a case that becomes a work order with the part already located. Select a component, then open a case.', real: 'This alert → case → work-order loop is the part you’d otherwise build yourself. It’s why C3 sells applications and not only a platform.'}
      ],
      pf: [
        {t: 'Integrate the sources', crumb: 'Foundry · Pipeline Builder', h: () => lanes([[{n: 'sensor_daily', c: 'src'}, {n: 'Clean and resample', s: 'daily, per component'}, {n: 'Join flight_hours'}, {n: 'component_features', c: 'hl'}], [{n: 'maintenance_log', c: 'src'}, {n: 'Parse removal reasons'}, {n: 'failure_labels', c: 'hl'}], [{n: 'parts_stock', c: 'src'}, {n: 'inventory', c: 'hl'}]]), say: 'Each source syncs through Data Connection and gets shaped in Pipeline Builder or in code. Every output dataset carries lineage back to the raw files.', real: 'Foundry handles integration well. What it doesn’t give you is a reliability-specific feature library: you decide what “degradation” looks like.'},
        {t: 'Model the fleet in the Ontology', crumb: 'Foundry · Ontology Manager', h: () => graph('fleet', 250), say: 'Aircraft, components, parts and depots become object types with links. Sensor history attaches to each Component as a time-series property, so apps and agents navigate the fleet instead of joining tables.', real: 'Airbus’s Skywise data platform runs on Foundry, so this is a proven pattern. Foundry is a serious predictive maintenance option.'},
        {t: 'Train and bind a risk model', crumb: 'Foundry · Code Workspace', h: () => cell('f-pf-3', 'Python · JupyterLab in Code Workspaces', `from foundry_sim import Dataset, Ontology   # illustrative wrapper
from sklearn.linear_model import LogisticRegression

X, y = Dataset("component_features").to_pandas(), Dataset("failure_labels").to_pandas()
model = LogisticRegression().fit(X[["vib_z", "vib_slope", "hours_90d"]], y.failed_30d)

# Publish scores as a property on Component objects
scores = model.predict_proba(X_current)[:, 1]
Ontology.objects("Component").update(property="riskScore", values=scores)`, () => `${tbl(['Tail', 'Component', 'Deviation (σ)', 'riskScore', 'Time to threshold'], fleetTop(), [2, 3])}<p class="small mute" style="margin-top:8px">36 Component objects updated. The scores match the C3 run because the data and the model are the same.</p>`), say: 'A data scientist trains the model in a Code Workspace or brings one in. Its output becomes a property on each Component object.', real: 'Model quality comparable to C3’s is realistic, since the math is the same. The effort goes into designing the features and labels that C3 ships prebuilt.'},
        {t: 'Maintainer queue in Workshop', crumb: 'Foundry · Workshop app', h: () => fleetApp('pf'), say: 'A Workshop app shows the queue. The Schedule inspection action writes a work order back to the maintenance system, and AIP drafts the justification from the object’s evidence.', real: 'Where Foundry pulls ahead: the same Ontology can also hold crew schedules, flight plans and supply, so maintenance decisions connect to the rest of the operation.'}
      ],
      db: [
        {t: 'Land raw telemetry in Bronze', crumb: 'Databricks · Notebook', h: () => cell('f-db-1', 'Python · Auto Loader', `(spark.readStream.format("cloudFiles")
   .option("cloudFiles.format", "json")
   .load("/Volumes/fleet/raw/telemetry/")
   .writeStream
   .option("checkpointLocation", "/Volumes/fleet/chk/bronze")
   .toTable("fleet.bronze.sensor_readings"))`, () => `<p style="margin:0">Stream active · <b>${fx(F.tables[0].rows.length)}</b> rows written to <span class="mono">fleet.bronze.sensor_readings</span> (sample). Same code at production scale handles billions of rows a year.</p>`), say: 'Auto Loader picks up new telemetry files incrementally and writes them to a Delta table governed by Unity Catalog.', real: 'This is Databricks at its best: cheap, elastic ingestion of very large sensor volumes, in open formats you own.'},
        {t: 'Clean, resample and engineer features', crumb: 'Databricks · Notebook', h: () => cell('f-db-2', 'Python · PySpark', `from pyspark.sql import functions as F, Window as W
w = W.partitionBy("tail", "component").orderBy("day")

daily = (spark.table("fleet.bronze.sensor_readings")
  .groupBy("tail", "component", F.to_date("ts").alias("day"))
  .agg(F.avg("vib_rms_g").alias("vib"), F.avg("oil_temp_c").alias("temp")))

feats = (daily
  .withColumn("vib_7d",  F.avg("vib").over(w.rowsBetween(-6, 0)))
  .withColumn("base",    F.avg("vib").over(w.rowsBetween(-89, -30)))
  .withColumn("base_sd", F.stddev("vib").over(w.rowsBetween(-89, -30)))
  .withColumn("vib_z",   (F.col("vib_7d") - F.col("base")) / F.col("base_sd")))

feats.write.mode("overwrite").saveAsTable("fleet.gold.component_features")`, () => tbl(['tail', 'component', 'vib_7d', 'base', 'vib_z'], F.S.slice(0, 6).map(s => [s.t, s.c.id, s.rec.toFixed(3), s.base.toFixed(3), s.z.toFixed(2)]), [2, 3, 4]) + '<p class="small mute" style="margin-top:8px">Top 6 rows by vib_z, latest day.</p>'), say: 'You write the resampling, baselines and degradation features yourself. Here it’s a couple dozen lines of PySpark.', real: 'Easy for a strong data team. The catch is that the failure-mode knowledge C3 ships becomes your team’s to research, validate and maintain.'},
        {t: 'Train and track in MLflow', crumb: 'Databricks · Experiments', h: () => tbl(['Run', 'Model', 'Features', 'AUC (simulated)', 'Status'], [['3', 'Gradient boosting', 'vib_z, slope, hours', '0.91', 'Registered: fleet.ml.failure_risk@champion'], ['2', 'Gradient boosting', 'vib_z, slope', '0.89', ''], ['1', 'Logistic regression', 'vib_z', '0.84', '']], [3]), say: 'Experiments are tracked in MLflow. The winning model is registered in Unity Catalog with lineage back to the feature table.', real: 'Databricks gives data scientists the most freedom here: any library, any model, as many runs as the budget allows.'},
        {t: 'Score and surface', crumb: 'Databricks · AI/BI dashboard and Genie', h: () => { const hi = F.S.filter(s => s.risk > .5); return `<div class="tw">${tbl(['Tail', 'Component', 'Risk', 'Time to threshold', 'Part on hand'], F.S.slice(0, 6).map(s => [s.t, s.c.n, rpct(s.risk), daysTxt(s), F.parts(s.c.part)]), [2])}<div class="foot">Dashboard tile · fleet.gold.component_risk · refreshed nightly by a scheduled job</div></div><div class="genie" style="margin-top:12px"><div class="qq">Genie: Which components are above 50% failure risk, and is the part in stock?</div><div>${hi.map(s => `${s.t} ${s.c.n} (${rpct(s.risk)}), part ${s.c.part}: ${F.parts(s.c.part)}`).join('; ')}.</div></div><div style="margin-top:12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn" disabled>Open work order</button><span class="small mute">Not native. You’d build it with Databricks Apps and Lakebase, or push to your maintenance system from a job.</span></div>`; }, say: 'A scheduled job scores components nightly. An AI/BI dashboard and Genie let anyone ask which components crossed 50% risk this week.', real: 'The number is identical to C3’s. What’s missing is everything after it: alert triage, cases, work orders and parts, which you would build.'}
      ]
    },
    verdict: {
      c3: {fit: 95, ttv: 'About 1–3 months to first alerts', who: 'C3 or a partner configures it; reliability engineers use it', plus: 'Prebuilt asset model, normalization, failure models, and the alert → case → work-order workflow', minus: 'Less flexible outside the app’s model, and the vendor is mid-way through a business-model change'},
      pf: {fit: 80, ttv: 'About 2–4 months to a working queue', who: 'Palantir or in-house Foundry builders', plus: 'Write-back, AIP, and maintenance linked to scheduling, supply and the rest of the operation', minus: 'You design the reliability logic, with no prebuilt failure-mode library'},
      db: {fit: 55, ttv: 'Weeks to scores, months to a full workflow', who: 'Your own data engineers and data scientists', plus: 'Full control, lowest cost at very large sensor volumes, open formats', minus: 'You build the asset model, alert triage, cases, work orders and the maintainer UI'}
    },
    close: {db: [35, 40], pf: [65, 20], c3: [95, 0]}
  },
  storm: {
    tab: 'Storm supply response', fit: 'pf', blurb: 'Warehouses, trucks, shelters and roads',
    title: 'Keep every shelter supplied while the roads keep changing',
    brief: 'A storm hits fictional Harbor County: three warehouses, nine trucks, seven open shelters and one on standby. Roads close, trucks break down and shelters fill. The logistics lead has to see what’s at risk and re-route supplies, and the decision has to land in the dispatch system, not a spreadsheet.',
    obj: ['Detect shelters dropping below 24 hours of supply', 'Propose reroutes and new dispatches as conditions change', 'Have a person approve, then write the decision back to dispatch with an audit trail', 'Keep shelter rosters visible only to the mass-care team'],
    scale: 'Five live sources at different speeds: truck telematics every 30 seconds, road closures every 5 minutes, inventory every 15 minutes, shelter intake from a spreadsheet each hour, and a dispatch system that has to be written back to.',
    flows: {
      pf: [
        {t: 'Connect five live sources', crumb: 'Foundry · Data Connection and Pipeline Builder', h: () => lanes([[{n: 'Warehouse inventory', s: 'ERP · 15 min', c: 'src'}, {n: 'Truck telematics', s: 'stream · 30 s', c: 'src'}, {n: 'Shelter intake', s: 'spreadsheet · hourly', c: 'src'}, {n: 'Road closures', s: 'state DOT feed · 5 min', c: 'src'}], [{n: 'Pipeline Builder', s: 'clean, join, geocode'}, {n: 'Ontology', c: 'hl'}, {n: 'Dispatch system (TMS)', s: 'two-way', c: 'hl'}]]), say: 'Each system lands through Data Connection. The dispatch system is wired both ways so decisions can flow back out.', real: 'In an emergency, how fast you can onboard messy, changing sources matters most, including a spreadsheet someone emails every hour. This is where Foundry earns its keep.'},
        {t: 'Build the operational Ontology', crumb: 'Foundry · Ontology Manager', h: () => graph('storm', 300) + '<div class="chips" style="margin-top:10px"><span>Action: Reassign shipment</span><span>Action: Dispatch shipment</span><span>Action: Close route</span><span>Action: Open shelter</span></div>', say: 'Objects mirror the real operation. Action types define what people and agents may change, with validation rules and permissions on each.', real: 'Property-level security means the mass-care team sees shelter rosters (dashed pink) while drivers see only addresses and loads.'},
        {t: 'Something changes, and AIP proposes', crumb: 'Foundry · AIP Logic', h: () => { const R = ST.compute(st.ev), risk = R.shel.filter(s => s.hrs < 24); return evToggles() + netSVG('props') + `<div class="log"><div class="ok">AIP Logic · replanSupply()</div><div>Read ${R.shel.length} Shelter, ${R.ships.length} Shipment, ${ST.E.length} Route and ${ST.TR.length} Truck objects</div>${R.closed.size ? '<div>Route R8 (Causeway) status = closed → ' + R.ships.filter(s => s.why === 'Route closed').map(s => s.id).join(', ') + ' blocked</div>' : ''}${R.down.size ? '<div>Truck T-04 status = down → SH-4 will not arrive</div>' : ''}<div>${risk.length ? 'Under 24 h: ' + risk.map(s => `${s.id} (${hrsTxt(s.hrs)})`).join(', ') : 'No shelter under 24 h'}</div>${R.props.map(p => `<div>Propose ${esc(propLine(p))}, ${p.min} min</div>`).join('')}</div>`; }, say: 'Toggle the events. An AIP Logic function recomputes projected supply for every shelter, then proposes reroutes and new dispatches, citing the objects it used. Proposed routes are highlighted on the map.', real: 'The agent proposes but doesn’t act. Write-back waits behind a human approval in the next step.'},
        {t: 'Approve and write back', crumb: 'Foundry · Workshop response board', h: () => stormAct('pf'), say: 'The logistics lead approves each proposal. The action updates the Ontology and calls the dispatch system, and everything lands in the audit log.', real: 'This decide-and-act loop is the core of Foundry. You can also try a second road closure on a branch without touching live data.'}
      ],
      c3: [
        {t: 'Describe the domain to C3 Code', crumb: 'C3 AI Studio · C3 Code', h: () => cell('s-c3-1', 'C3 Code prompt → generated Types (illustrative)', `// Prompt: "Track shelters, warehouses, trucks, routes and shipments
// during a storm. Predict which shelters run short in 24 hours."

entity type Shelter schema name 'SHLTR' {
  name: string
  population: int
  supplyPersonDays: double
  inbound: [Shipment](destination)
  stockoutRisk24h: double
}

entity type Shipment schema name 'SHPMT' {
  truck: Truck
  route: [Route]
  payloadPersonDays: double
  delayRisk: double
}`, () => '<p style="margin:0">Generated 6 Types, 2 metrics and an application scaffold. Review and deploy to the dev environment.</p>'), say: 'C3 has no prebuilt app for civil storm sheltering, so the domain starts as new Types. C3 Code (launched April 2026) generates them, plus an app scaffold, from a plain-language description.', real: 'C3’s nearest packaged app is Contested Logistics, built for the US Army. It’s close in spirit but a different domain.'},
        {t: 'Fuse the data into the new Types', crumb: 'C3 AI Studio · Data integration', h: () => mapping([['warehouses.stock_person_days', 'Facility.inventory'], ['shelters.population, water_pd, meals_pd', 'Shelter'], ['trucks (telematics stream)', 'Truck.position'], ['routes + DOT closures feed', 'Route.status'], ['shipments', 'Shipment']]), say: 'Sources are integrated into the new Types. Streaming telematics and hourly spreadsheets both work, but each new source is configured by a developer.', real: 'When conditions change hourly and a new data feed appears mid-response, that configuration loop matters.'},
        {t: 'Score the risk', crumb: 'C3 AI app · Risk view', h: () => { const R = ST.compute(st.ev); return evToggles() + netSVG('plain') + `<div class="out">${shelterTable(R, true)}<div style="margin-top:10px">${tbl(['Shipment', 'Status', 'Delay risk'], R.ships.map(s => [`${s.id} (${s.tr} → ${s.to})`, s.why, pct(s.delay)]), [2])}</div></div>`; }, say: 'C3’s strength shows here: probabilistic risk on every shelter and shipment, updated as events arrive. Toggle the events.', real: 'These are good predictions, but a prediction isn’t a dispatch.'},
        {t: 'Turn recommendations into dispatches', crumb: 'C3 AI app · Recommendations', h: () => stormAct('c3'), say: 'The app lists recommended reroutes. Getting them into the dispatch system with approvals and audit needs an integration and a workflow that someone builds.', real: 'Doable on C3, and C3 Code speeds it up, but it’s project work rather than a native primitive the way Foundry Actions are.'}
      ],
      db: [
        {t: 'Ingest batch and streaming feeds', crumb: 'Databricks · Notebook', h: () => cell('s-db-1', 'Python · Structured Streaming and Lakeflow Connect', `# Truck telematics: stream from the vendor's Kafka topic
(spark.readStream.format("kafka")
   .option("subscribe", "fleet.gps").load()
   .writeStream.toTable("storm.bronze.truck_positions"))

# ERP inventory, shelter spreadsheet, DOT closures:
# Lakeflow Connect + Auto Loader into storm.bronze.*`, () => '<p style="margin:0">5 sources landing in <span class="mono">storm.bronze</span> · telematics latency about 30 s · others on their own schedules.</p>'), say: 'Every feed lands in Delta tables within minutes: streaming for trucks, incremental files for everything else.', real: 'Ingestion is fast and cheap. Databricks will happily take all five sources.'},
        {t: 'Compute risk in SQL', crumb: 'Databricks · SQL editor', h: () => { const R = ST.compute(st.ev); return evToggles() + `<pre class="code">${codeHTML(`SELECT s.shelter_id, s.population,
  (LEAST(s.water_pd, s.meals_pd) + COALESCE(SUM(i.payload_pd), 0))
    / s.population * 24 AS hours_of_supply
FROM storm.silver.shelters s
LEFT JOIN storm.silver.inbound i
  ON i.shelter_id = s.shelter_id AND i.arrives
GROUP BY ALL
ORDER BY hours_of_supply;`)}</pre><div class="out">${shelterTable(R, false)}</div>`; }, say: 'A few lines of SQL find shelters under 24 hours of supply. Toggle the events to watch the answer change.', real: 'For seeing the situation, this is all you need, and it’s quick to stand up.'},
        {t: 'Ask Genie, plan in a notebook', crumb: 'Databricks · Genie and notebook', h: () => { const R = ST.compute(st.ev), risk = R.shel.filter(s => s.hrs < 24); return evToggles() + netSVG('props') + `<div class="genie" style="margin-top:12px"><div class="qq">Genie: Which shelters drop below 24 hours of supply, and why?</div><div>${risk.length ? risk.map(s => `${s.id} ${s.n} at ${hrsTxt(s.hrs)}${s.blocked.length ? ' (' + s.blocked.map(b => b.id + ' ' + b.why.toLowerCase()).join(', ') + ')' : s.id === 'S8' ? ' (newly opened, no stock)' : ''}`).join('; ') : 'None right now.'}</div></div><div class="out"><div class="small mute" style="margin-bottom:6px">Notebook <span class="mono">plan_resupply.py</span> output, the same plan Foundry’s agent proposed</div>${propsTable(R)}</div>`; }, say: 'Genie answers plain-language questions against the governed tables, and a notebook can compute the same resupply plan Foundry’s agent proposed.', real: 'So the analysis is all here. What’s missing is a place for the lead to approve and a path back into dispatch.'},
        {t: 'Close the loop yourself', crumb: 'Databricks Apps · Lakebase', h: () => cell('s-db-4', 'Python · Databricks App (Flask), the approval screen you would write', `@app.post("/approve/<proposal_id>")
def approve(proposal_id):
    with lakebase.connect() as db:                       # Lakebase (Postgres)
        p = db.execute("SELECT * FROM proposals WHERE id = %s",
                       [proposal_id]).fetchone()
        db.execute("INSERT INTO audit (proposal_id, actor, at) "
                   "VALUES (%s, %s, now())", [proposal_id, current_user()])
    tms.create_dispatch(p.truck, p.origin, p.destination)  # your TMS client
    return redirect("/")
# Still to build: permissions per role, validation, retries,
# conflict handling, notifications, the UI itself`, () => `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn" disabled>Approve</button><span class="small mute">This button exists once you’ve built and deployed the app above.</span></div>`), say: 'Databricks Apps plus Lakebase make this buildable on the platform: an approval screen, a transactional table, an audit trail and a call to the dispatch API.', real: 'It’s real engineering: permissions, retries, validation, audit and UI. Foundry provides those as configuration.'}
      ]
    },
    verdict: {
      pf: {fit: 95, ttv: 'Days to a working board, if Foundry is already in place', who: 'Foundry builders working with the operations team', plus: 'Ontology, Actions with write-back, property-level security and branching for what-ifs', minus: 'Platform cost and lock-in, and it needs people fluent in Foundry'},
      c3: {fit: 60, ttv: 'Weeks', who: 'C3 or partner developers, faster with C3 Code', plus: 'Strong probabilistic risk scoring', minus: 'A new domain means new Types and integrations, and write-back and approvals are project work'},
      db: {fit: 55, ttv: 'Days to the at-risk dashboard, weeks to an approval app', who: 'Your data team plus app developers', plus: 'Ingests everything fast, and SQL and Genie answer the questions', minus: 'Approval, write-back, permissions and audit are custom code on Apps and Lakebase'}
    },
    close: {db: [40, 40], pf: [95, 0], c3: [50, 30]}
  },
  crop: {
    tab: 'County crop yield forecasting', fit: 'db', blurb: 'Satellite, weather and soil data',
    title: 'Forecast corn yield for 30 counties before harvest',
    brief: 'Analysts forecast yield for 30 fictional counties from satellite greenness (NDVI), weather and soil. The deliverable is a forecast table that analysts query and share with partners. It is not an operational app.',
    obj: ['Turn imagery and weather into county features at scale', 'Run many experiments and pick the best model honestly, on a held-out season', 'Publish forecasts in SQL and share them with partners without copying'],
    scale: 'In production, satellite imagery runs to tens of terabytes per season, and teams run hundreds of experiments. The sample is 330 county-season rows of already-aggregated features.',
    flows: {
      db: [
        {t: 'Point Auto Loader at the imagery', crumb: 'Databricks · Notebook', h: () => cell('c-db-1', 'Python · Auto Loader', `tiles = (spark.readStream.format("cloudFiles")
   .option("cloudFiles.format", "binaryFile")
   .option("pathGlobFilter", "*.tif")
   .load("s3://ag-imagery/sentinel2/2026/"))`, () => tbl(CR.tables[1].cols, CR.tables[1].rows, [2]) + '<p class="small mute" style="margin-top:8px">6 sample tiles shown. Production: on the order of a million tiles per season.</p>'), say: 'Satellite tiles, weather grids and soil surveys land as files in cloud storage. Auto Loader tracks what’s new, and nothing gets copied into a proprietary store.', real: 'Data volume and open formats decide this one, and both favor the lakehouse.'},
        {t: 'Roll pixels up to county features', crumb: 'Databricks · Notebook', h: () => cell('c-db-2', 'Python · PySpark with H3', `ndvi = tiles.transform(compute_ndvi)          # (NIR - Red) / (NIR + Red)
ndvi = ndvi.withColumn("cell", F.expr("h3_longlatash3(lon, lat, 7)"))
county = (ndvi.join(county_cells, "cell")
   .groupBy("county", "season")
   .agg(F.max("ndvi").alias("ndvi_peak")))

features = (county.join(weather, ["county", "season"])
                  .join(soil, "county"))
features.write.saveAsTable("ag.gold.county_features")`, () => tbl(['county', 'season', 'ndvi_peak', 'july_precip_mm', 'gdd', 'soil_idx', 'irrigated_pct', 'yield_bu_ac'], CR.tables[0].rows.slice(-6), [2, 3, 4, 5, 6, 7]) + '<p class="small mute" style="margin-top:8px">Latest rows. 2026 yields are blank because that’s what we forecast.</p>'), say: 'Pixels roll up to county-season features: peak greenness, July rainfall, growing degree days, soil quality and share irrigated.', real: 'This is heavy, parallel, code-first work, exactly the workload Spark was built for.'},
        {t: 'Run experiments', crumb: 'Databricks · MLflow', h: () => expView('db'), say: 'Pick features and a model type, then train. Each run is logged with its parameters and its error on the held-out 2025 season. Try dropping July rainfall, or switching between linear and non-linear.', real: 'Hundreds of runs like this are routine. Notice that the error depends on the features and the model, not on which vendor runs it.'},
        {t: 'Publish and share the forecast', crumb: 'Databricks · Unity Catalog, AI/BI and Delta Sharing', h: () => forecastView('db'), say: 'The champion run is registered in Unity Catalog, a job writes 2026 forecasts to a table, analysts query it in SQL, and Delta Sharing hands it to a partner without copying. Select a county.', real: 'The deliverable is a governed table, not an operational app, so nothing else is needed.'}
      ],
      pf: [
        {t: 'Ingest, or work over the lake', crumb: 'Foundry · Data Connection and Code Repositories', h: () => lanes([[{n: 'Imagery in cloud storage', s: 'tens of TB', c: 'src'}, {n: 'Virtual table or sync', s: 'Data Connection'}, {n: 'Zonal statistics', s: 'PySpark in Code Repositories'}, {n: 'county_features', c: 'hl'}]]), say: 'Foundry can sync the files or register virtual tables over data that stays in the lakehouse, then run PySpark transforms in Code Repositories.', real: 'It works, since Foundry runs Spark too. But you’d be paying an operational platform for bulk raster processing, and copying tens of terabytes in is a choice you’d rather avoid.'},
        {t: 'Experiment in a Code Workspace', crumb: 'Foundry · Code Workspaces', h: () => expView('pf'), say: 'Data scientists use JupyterLab inside Code Workspaces. Same features, same models, same error.', real: 'Capable, but more managed and constrained than a notebook on your own lake, and teams that live in open-source tooling notice.'},
        {t: 'Bind forecasts to the Ontology', crumb: 'Foundry · Ontology Manager', h: () => graph('crop', 190), say: 'Forecasts become Yield forecast objects linked to County objects, ready for apps and AIP.', real: 'This only pays off if forecasts drive operational decisions, such as flagging counties for program review. When they do, “Databricks underneath, Foundry on top” is the common pattern.'},
        {t: 'Forecast board in Workshop', crumb: 'Foundry · Workshop app', h: () => forecastView('pf'), say: 'Program staff browse the forecast and can flag a county for review, which is an Action with an audit trail. Select a county.', real: 'Great when people act on the forecast. Overkill if the audience only queries a table.'}
      ],
      c3: [
        {t: 'Generate Types with C3 Code', crumb: 'C3 AI Studio · C3 Code', h: () => cell('c-c3-1', 'C3 Code prompt → generated Types (illustrative)', `// Prompt: "County corn yield forecasts from NDVI, weather and soil,
// with a dashboard and drill-down by county."

entity type County schema name 'CNTY' {
  name: string
  soilIndex: double
  irrigatedPct: double
  forecasts: [YieldForecast](county)
}

entity type YieldForecast schema name 'YLDF' {
  county: County
  season: int
  predictedBuPerAcre: double
}`, () => '<p style="margin:0">Generated 4 Types and a dashboard scaffold.</p>'), say: 'C3 has no prebuilt app for crop yield, so the domain starts as generated Types.', real: 'C3 Code makes this step quick. The harder parts of this job lie upstream.'},
        {t: 'Bring in precomputed features', crumb: 'C3 AI Studio · Data integration', h: () => mapping([['ag.gold.county_features (from the lakehouse)', 'County, YieldObservation'], ['weather summaries', 'WeatherObservation'], ['raw Sentinel-2 tiles', 'not ingested: processed upstream']]), say: 'Pixel-level raster processing at this scale normally happens upstream, often in a lakehouse. C3 ingests the county-level features.', real: 'So C3 ends up depending on a data platform for the hardest part of this job.'},
        {t: 'Train in a C3 ML pipeline', crumb: 'C3 AI Studio · ML', h: () => expView('c3'), say: 'The model trains fine: same features, same math, same error.', real: 'The research loop (try, compare, discard, repeat) isn’t what an application-centric platform optimizes for.'},
        {t: 'Generated forecast dashboard', crumb: 'C3 AI app (generated)', h: () => forecastView('c3'), say: 'C3 Code generates a dashboard over the forecast Types. Select a county.', real: 'This is the weakest fit of the three: you’d be buying an application platform for an analytics deliverable.'}
      ]
    },
    verdict: {
      db: {fit: 95, ttv: 'Days to first experiments', who: 'Your own data scientists', plus: 'Open formats at terabyte scale, unlimited experiments, SQL and Delta Sharing for delivery', minus: 'If forecasts must drive operational decisions, you build the app layer'},
      pf: {fit: 65, ttv: 'Weeks', who: 'Data scientists in Code Workspaces, Foundry builders for apps', plus: 'Forecasts can flow straight into operational apps, Actions and AIP', minus: 'Pays an operational platform for bulk raster work, in a more constrained data science environment'},
      c3: {fit: 40, ttv: 'Weeks to months', who: 'C3 or partner developers', plus: 'C3 Code can generate a forecast app quickly', minus: 'No prebuilt app, raster processing happens elsewhere, and research iteration isn’t its design center'}
    },
    close: {db: [95, 0], pf: [60, 20], c3: [30, 30]}
  }
};
const SCK = ['fleet', 'storm', 'crop'];

/* ---------- lab render ---------- */
function renderPicker(){
  $('#picker').innerHTML = SCK.map(k => `<button class="pick" data-act="sc" data-k="${k}" aria-pressed="${st.sc === k}"><b>${SC[k].tab}</b><span>${SC[k].blurb} · best fit: ${PL[SC[k].fit]}</span></button>`).join('');
}
function dataView(sc){
  const T = sc === 'fleet' ? F.tables : sc === 'storm' ? ST.tables : CR.tables, t = T[clamp(st.tbl, 0, T.length - 1)];
  return `<div class="tbar" role="group" aria-label="Sample tables">${T.map((x, i) => `<button class="tb" data-act="tbl" data-i="${i}" aria-pressed="${x === t}">${x.n}</button>`).join('')}<span class="sp"></span><button class="btn" data-act="copy">Copy CSV</button></div><div class="tw">${tbl(t.cols, t.rows.slice(0, 8), t.num || [])}<div class="foot">${fx(t.rows.length)} rows · showing ${Math.min(8, t.rows.length)} · sample data</div></div><div id="copyBox"></div>`;
}
function renderLab(){
  const sc = SC[st.sc], flow = sc.flows[st.pl], s = flow[st.step], v = sc.verdict[st.pl];
  st.seen[st.sc + st.pl + st.step] = true;
  const ptabs = ORD.map(p => `<button class="pt ${p}" data-act="pl" data-k="${p}" aria-pressed="${st.pl === p}">${PL[p]}${sc.fit === p ? '<i>best fit</i>' : ''}</button>`).join('');
  const rail = flow.map((x, i) => `<button data-act="step" data-i="${i}"${i === st.step ? ' aria-current="step"' : ''} class="${st.seen[st.sc + st.pl + i] ? 'done' : ''}"><small>Step ${i + 1} of ${flow.length}</small>${x.t}</button>`).join('');
  const close = ORD.map(p => { const [n, b] = sc.close[p]; return `<div class="cr ${p}"><span class="lbl">${PL[p]}</span><div class="cbar" role="img" aria-label="${PL[p]}: ${n}% native, ${b}% more with custom build"><i class="nat" style="width:${n}%"></i><i class="bld" style="width:${b}%"></i></div><small>${n}% native${b ? ` + ${b}% with custom build` : ''}</small></div>`; }).join('');
  $('#scen').innerHTML = `<div class="scen"><div><h3>${sc.title}</h3><p>${sc.brief}</p><p class="small mute">${sc.scale}</p></div><div class="obj"><b>Objective</b><ul>${sc.obj.map(o => `<li>${o}</li>`).join('')}</ul></div></div>
  <div class="data">${dataView(st.sc)}</div>
  <div class="ptabs" role="group" aria-label="Platform">${ptabs}</div>
  <div class="wbg ${st.pl}"><nav class="rail" aria-label="Steps">${rail}</nav><div><div class="wb-win"><div class="wt"><span class="dot"></span><b>${PL[st.pl]}</b><span class="mute">${s.crumb}</span></div><div class="wbody" id="wbody">${s.h()}</div></div>
  <div class="say"><div><h4>What’s happening</h4><p>${s.say}</p></div><div><h4>In real life</h4><p>${s.real}</p></div></div>
  <div class="navb"><button class="btn" data-act="prev"${st.step ? '' : ' disabled'}>Back</button>${st.step < flow.length - 1 ? '<button class="btn pri" data-act="next">Next step</button>' : `<button class="btn pri" data-act="nextpl">Try ${PL[ORD[(ORD.indexOf(st.pl) + 1) % 3]]} on this job</button>`}</div></div></div>
  <div class="verdict ${st.pl}"><div><div class="small mute">${PL[st.pl]} on this job</div><div class="fit">${v.fit}<span style="font-size:22px">/100 fit</span></div></div><dl><dt>Time to value</dt><dd>${v.ttv}</dd><dt>Who builds it</dt><dd>${v.who}</dd><dt>Strength here</dt><dd>${v.plus}</dd><dt>Strain here</dt><dd>${v.minus}</dd></dl></div>
  <div class="close"><h3>How close each one gets</h3><p class="small mute" style="margin:0">Share of the best-fit outcome reached natively (solid) and with significant custom build (striped). This is a judgment, not a benchmark.</p>${close}</div>`;
  drawAll();
}
const DRAW = {graph: drawGraph, line: drawLine, raw: drawRaw, net: drawNet, hex: drawHex};
function drawAll(){ $$('#scen [data-draw]').forEach(el => DRAW[el.dataset.draw]?.(el)); }
let labW = 0;
const labRO = new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if (w !== labW) { labW = w; drawAll(); } }); labRO.observe($('#lab .wrap'));

/* ---------- lab events ---------- */
function toCSV(t){ const q = v => { const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return [t.cols, ...t.rows].map(r => r.map(q).join(',')).join('\n'); }
$('#lab').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) { const hx = e.target.closest('.hx'); if (hx) { st.hsel = +hx.dataset.i; refreshBody(); } return; }
  const a = b.dataset.act, k = b.dataset.k;
  const flow = SC[st.sc].flows[st.pl];
  if (a === 'sc') { st.sc = k; st.pl = SC[k].fit; st.step = 0; st.tbl = 0; renderPicker(); renderLab(); }
  else if (a === 'pl') { st.pl = k; st.step = 0; renderLab(); }
  else if (a === 'step') { st.step = +b.dataset.i; renderLab(); }
  else if (a === 'next') { st.step = Math.min(flow.length - 1, st.step + 1); renderLab(); $('.wbg').scrollIntoView({block: 'nearest'}); }
  else if (a === 'prev') { st.step = Math.max(0, st.step - 1); renderLab(); }
  else if (a === 'nextpl') { st.pl = ORD[(ORD.indexOf(st.pl) + 1) % 3]; st.step = 0; renderLab(); $('.ptabs').scrollIntoView({block: 'nearest'}); }
  else if (a === 'tbl') { st.tbl = +b.dataset.i; renderLab(); }
  else if (a === 'copy') {
    const T = st.sc === 'fleet' ? F.tables : st.sc === 'storm' ? ST.tables : CR.tables, t = T[clamp(st.tbl, 0, T.length - 1)], csv = toCSV(t);
    const show = () => { $('#copyBox').innerHTML = `<p class="small mute" style="margin:8px 0 4px">Copying isn’t available here. Select all in the box below and copy.</p><textarea style="width:100%;height:140px;font:13px 'JetBrains Mono',monospace;background:var(--code);color:#fff;border:1px solid var(--line);border-radius:8px;padding:8px" readonly>${esc(csv)}</textarea>`; $('#copyBox textarea').select(); };
    try { navigator.clipboard.writeText(csv).then(() => { b.textContent = 'Copied ' + fx(t.rows.length) + ' rows'; setTimeout(() => { b.textContent = 'Copy CSV'; }, 1800); }, show); } catch (_) { show(); }
  }
  else if (a === 'run') {
    const out = $('#out-' + k); out.hidden = false; out.innerHTML = '<p class="mute" style="margin:0">Running on serverless compute…</p>'; b.disabled = true;
    setTimeout(() => { st.ran[k] = true; refreshBody(); }, 650);
  }
  else if (a === 'fsel') { st.fsel = +b.dataset.i; refreshBody(); }
  else if (a === 'case') { st.cases[k] = {id: 'CASE-' + (4100 + Object.keys(st.cases).length), wo: 'WO-' + (88200 + Object.keys(st.cases).length), at: nowHM()}; refreshBody(); }
  else if (a === 'insp') { const s = F.S.find(x => x.t + x.c.id === k), t = nowHM(); st.flog.push({k, lines: [`${t} Action scheduleInspection applied by maint.planner`, `${t} Write-back → maintenance system: work order WO-${88300 + st.flog.length} created`, `${t} AIP drafted justification: “${s.t} ${s.c.n} vibration is ${pct(s.rec / s.base - 1)} above baseline (${daysTxt(s).toLowerCase()} to the removal threshold). Part ${s.c.part}: ${F.parts(s.c.part)}.”`, `${t} Audit log entry written`]}); refreshBody(); }
  else if (a === 'ev') { st.ev[k] = !st.ev[k]; refreshBody(); }
  else if (a === 'appr') { const t = nowHM(); st.appr[b.dataset.sig] = t; const txt = b.dataset.txt; st.slog.push({ok: true, t: `${t} Action applied by logistics.lead: ${txt}`}, {t: `${t} Ontology updated · Shipment and Truck objects edited`}, {t: `${t} Webhook → dispatch system: DSP-${7700 + st.slog.length} created, driver notified`}, {t: `${t} Audit log entry written`}); refreshBody(); }
  else if (a === 'c3send') { st.c3send = true; refreshBody(); }
  else if (a === 'kind') { st.kind = k; refreshBody(); }
  else if (a === 'train') { const f = CR.FEATS.map(x => x.k).filter(x => st.feats[x]); if (!f.length) { b.textContent = 'Pick at least one feature'; return; } addRun(f, st.kind, 'you'); refreshBody(); }
  else if (a === 'flag') { st.flags[k] = nowHM(); refreshBody(); }
});
$('#lab').addEventListener('change', e => { const t = e.target; if (t.dataset.act === 'feat') st.feats[t.dataset.k] = t.checked; });
$('#lab').addEventListener('keydown', e => { const hx = e.target.closest?.('.hx'); if (hx && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); st.hsel = +hx.dataset.i; refreshBody(); $(`.hx[data-i="${st.hsel}"]`)?.focus(); } });
function refreshBody(){
  const s = SC[st.sc].flows[st.pl][st.step], y = window.scrollY;
  $('#wbody').innerHTML = s.h(); drawAll(); window.scrollTo(0, y);
}

/* ---------- decision helper ---------- */
const QS = [
  ['A packaged application already exists for this problem, such as predictive maintenance, inventory optimization or AML', {c3: 3}],
  ['The output is a decision someone acts on in an operational system, so it needs write-back', {pf: 3, c3: 1}],
  ['Many siloed sources must be fused into one live operating picture', {pf: 2, db: 1}],
  ['Data volume is large (terabytes or more) or the work is exploratory data science', {db: 3}],
  ['You have in-house data engineers and scientists who prefer code and open-source tools', {db: 2}],
  ['Open formats and avoiding lock-in are hard requirements', {db: 2}],
  ['You need results in weeks and have little in-house build capacity', {c3: 2, pf: 1}],
  ['Fine-grained, auditable access control across many user groups is central', {pf: 2, db: 1}]
];
const qsOn = new Set([1, 4]);
$('#qs').innerHTML = QS.map((q, i) => `<label for="q${i}"><input type="checkbox" id="q${i}" data-i="${i}"${qsOn.has(i) ? ' checked' : ''}><span>${q[0]}</span></label>`).join('');
const MAX = {db: 0, pf: 0, c3: 0}; QS.forEach(q => Object.entries(q[1]).forEach(([k, v]) => { MAX[k] += v; }));
function renderRes(){
  const sc = {db: 0, pf: 0, c3: 0}; qsOn.forEach(i => Object.entries(QS[i][1]).forEach(([k, v]) => { sc[k] += v; }));
  const n = k => sc[k] / MAX[k], rank = [...ORD].sort((a, b) => n(b) - n(a)), top = rank[0], second = rank[1];
  let msg;
  if (!qsOn.size) msg = 'Check a few statements to see a lean.';
  else if (n(top) - n(second) < .12 && n(top) > 0) {
    const pair = [top, second];
    msg = pair.includes('db')
      ? `<b>${PL[top]}</b> and <b>${PL[second]}</b> are close. That usually points to a combination: Databricks underneath for the data, and ${PL[pair.find(p => p !== 'db')]} on top for the ${pair.includes('pf') ? 'operational' : 'application'} layer.`
      : '<b>Foundry</b> and <b>C3 AI</b> are close. The tiebreaker is whether a C3 packaged application really matches your problem, or whether you need to build and act across many systems, which favors Foundry.';
  }
  else msg = {db: '<b>Databricks</b> leads. The hard part looks like data volume, experimentation or openness, which is lakehouse territory.', pf: '<b>Foundry</b> leads. The hard part looks like fusing systems and acting on decisions, which is where the Ontology earns its cost.', c3: '<b>C3 AI</b> leads. Check whether one of its packaged applications really matches your problem before you buy the platform.'}[top];
  $('#res').innerHTML = `<h3>Lean</h3>${ORD.map(k => `<div class="rr ${k}"><b>${PL[k]}</b><div class="bb"><i style="width:${Math.round(n(k) * 100)}%"></i></div><span>${Math.round(n(k) * 100)}</span></div>`).join('')}<p style="margin-top:14px">${msg}</p><p class="small mute">Score = share of each platform’s possible points from the statements you checked.</p>`;
}
$('#qs').addEventListener('change', e => { const i = +e.target.dataset.i; e.target.checked ? qsOn.add(i) : qsOn.delete(i); renderRes(); });

/* ======================================================================
   MOTION EXPLAINERS
   ====================================================================== */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = {db: '#8fd3ff', pf: '#b9a8ff', c3: '#ffad8f'};
const ez = x => x < .5 ? 2 * x * x : 1 - ((-2 * x + 2) ** 2) / 2;
const pr = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function along(pts, f){
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let r = f * L;
  for (let i = 0; i < seg.length; i++) { if (r <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, r / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } r -= seg[i]; }
  return pts[pts.length - 1];
}
const n1 = v => (+v).toFixed(1);
const mixHex = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(B[i] + (v - B[i]) * k).toString(16).padStart(2, '0')).join(''); };
const TX = (x, y, s, o = {}) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a || 'middle'}" fill="${o.f || '#fff'}"${o.w ? ` font-weight="${o.w}"` : ''}${o.s || o.m ? ` style="${o.s ? `font-size:${o.s}px;` : ''}${o.m ? 'white-space:pre' : ''}"` : ''}${o.op != null ? ` opacity="${Math.round(o.op * 100) / 100}"` : ''}${o.m ? ' font-family="JetBrains Mono, ui-monospace, monospace"' : ''}>${esc(s)}</text>`;
const RC = (x, y, w, h, o = {}) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${o.r ?? 10}" fill="${o.f || 'none'}"${o.fo != null ? ` fill-opacity="${o.fo}"` : ''} stroke="${o.s || 'none'}"${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.so != null ? ` stroke-opacity="${o.so}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
const LN = (pts, o = {}) => `<polyline fill="none" points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}" stroke="${o.s || '#fff'}" stroke-width="${o.w || 2}" stroke-opacity="${o.so ?? .3}"${o.d ? ` stroke-dasharray="${o.d}"` : ''} stroke-linejoin="round"/>`;
const TK = (p, c, op = 1) => op > 0 ? `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="8" fill="#fff" stroke="${c}" stroke-width="3" opacity="${op}"/>` : '';
const ML = (x, y, s, o) => { const ls = s.split('\n'); return ls.map((l, i) => TX(x, y + (i - (ls.length - 1) / 2) * 15 + 4.5, l, o)).join(''); };

const PLAYERS = [];
function makePlayer(root, scene){
  const svg = $('.vstage svg', root), cap = $('.cap', root), bar = $('.pb i', root), tm = $('.tm', root), bp = $('[data-p="play"]', root), br = $('[data-p="re"]', root), bs = $('[data-p="snd"]', root), big = $('[data-p="big"]', root), stat = $('.stat', root), vlen = $('.vlen', root), trx = $('.trx div', root);
  const n = scene.caps.length, segS = scene.caps.map(c => c[0]), segE = segS.map((s, i) => i < n - 1 ? segS[i + 1] : scene.dur);
  const ends = segE.map((e, i) => i < n - 1 ? e - .01 : e);
  const hasAudio = !!(scene.audio && scene.audio.length === n && scene.audio.every(a => a && a.f && a.d));
  const au = hasAudio ? new Audio() : null;
  let sound = hasAudio, seg = 0, audioDone = true, rate = 1, started = false;
  let t = RM ? scene.dur : 0, playing = false, last = 0, W = 0, L = null, lastCap = '', lastStat = '';
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const segOf = x => { let i = 0; segS.forEach((s, k) => { if (x >= s - 1e-6) i = k; }); return i; };
  const narrLen = hasAudio ? segS.reduce((a, s, i) => a + Math.max(segE[i] - s, scene.audio[i].d + .35), 0) : 0;
  if (vlen) vlen.textContent = hasAudio ? `${fmt(narrLen)} with narration · ${fmt(scene.dur)} without` : `${fmt(scene.dur)} animation`;
  if (bs && !hasAudio) bs.hidden = true;
  if (trx && scene.narr) trx.innerHTML = scene.narr.map(p => `<p>${esc(p)}</p>`).join('');
  if (au) { au.preload = 'auto'; au.addEventListener('ended', () => { audioDone = true; }); au.addEventListener('error', () => { audioDone = true; rate = 1; }); }
  const narrated = () => !!(au && sound);
  function startSeg(i){
    seg = i; audioDone = true; rate = 1;
    if (!narrated()) return;
    const a = scene.audio[i];
    rate = RM ? 1 : clamp((segE[i] - segS[i]) / (a.d + .35), .4, 1);
    audioDone = false;
    try { au.src = a.f; au.currentTime = 0; const p = au.play(); if (p && p.catch) p.catch(() => { audioDone = true; rate = 1; }); } catch (_) { audioDone = true; rate = 1; }
  }
  const stopAudio = () => { if (au) { try { au.pause(); } catch (_) {} } };
  function draw(){
    const w = Math.round(svg.clientWidth || 600);
    if (w !== W || !L) { W = w; L = scene.layout(W); svg.setAttribute('viewBox', `0 0 ${W} ${L.H}`); svg.setAttribute('height', L.H); }
    const hold = !RM && playing && narrated() && !audioDone && t >= segE[seg] - .012;
    svg.innerHTML = scene.render(t, L, hold ? .5 + .5 * Math.sin(performance.now() / 260) : 0);
    const ci = narrated() && (playing || !audioDone) ? seg : segOf(t), c = scene.caps[ci][1];
    if (c !== lastCap) { cap.textContent = c; lastCap = c; }
    if (stat && scene.status) { const s = scene.status(t); if (s !== lastStat) { stat.innerHTML = s; lastStat = s; } }
    bar.style.width = (t / scene.dur * 100).toFixed(2) + '%';
    tm.textContent = narrated() && started ? `Part ${ci + 1} of ${n}` : fmt(t) + ' / ' + fmt(scene.dur);
    bp.textContent = RM ? (t >= scene.dur ? 'Step through' : 'Next step') : playing ? 'Pause' : t >= scene.dur ? 'Play again' : started ? 'Resume' : 'Play';
    if (big) { big.hidden = started; const lb = $('span', big); if (lb) lb.textContent = narrated() ? 'Play with narration' : 'Play'; }
    if (bs) { bs.setAttribute('aria-pressed', String(sound)); bs.textContent = sound ? 'Narration on' : 'Narration off'; }
  }
  function tick(now){
    if (!playing) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (narrated()) {
      const cap2 = seg < n - 1 ? segE[seg] - .01 : scene.dur;
      t = Math.min(cap2, t + dt * rate);
      if (t >= cap2 - .001 && audioDone) {
        if (seg < n - 1) { t = segS[seg + 1]; startSeg(seg + 1); }
        else { t = scene.dur; playing = false; }
      }
    } else { t = Math.min(scene.dur, t + dt); if (t >= scene.dur) playing = false; }
    draw(); if (playing) requestAnimationFrame(tick);
  }
  function pause(){ if (!playing && audioDone) return; playing = false; stopAudio(); draw(); }
  function play(){
    PLAYERS.forEach(p => { if (p.root !== root) p.pause(); });
    started = true;
    if (t >= scene.dur - .001) { t = 0; seg = 0; audioDone = true; }
    playing = true; last = performance.now();
    if (narrated()) { const i = segOf(t); if (i === seg && !audioDone) { const p = au.play(); if (p && p.catch) p.catch(() => { audioDone = true; }); } else startSeg(i); }
    draw(); requestAnimationFrame(tick);
  }
  function step(){
    PLAYERS.forEach(p => { if (p.root !== root) p.pause(); });
    started = true;
    const i = ends.findIndex(e => e > t + .02), k = i < 0 || t >= scene.dur ? 0 : i;
    t = ends[k]; stopAudio(); startSeg(k); draw();
  }
  bp.addEventListener('click', () => { if (RM) step(); else if (playing) pause(); else play(); });
  if (big) big.addEventListener('click', () => { if (RM) step(); else play(); });
  br.addEventListener('click', () => { stopAudio(); audioDone = true; if (RM) { t = scene.dur; step(); } else { t = 0; seg = 0; play(); } });
  if (bs) bs.addEventListener('click', () => {
    sound = !sound;
    if (!sound) { stopAudio(); audioDone = true; rate = 1; }
    else if (playing) { const i = segOf(t); t = segS[i]; startSeg(i); }
    draw();
  });
  $('.pb', root).addEventListener('click', e => {
    const r = $('.pb span', root).getBoundingClientRect(); stopAudio(); audioDone = true;
    t = clamp((e.clientX - r.left) / r.width, 0, 1) * scene.dur; seg = segOf(t); started = true;
    if (playing && narrated()) startSeg(seg);
    draw();
  });
  if (!hasAudio && !RM) {
    let seen = false;
    const io = new IntersectionObserver(en => { const e = en[0]; if (e.isIntersecting && e.intersectionRatio >= .5 && !seen) { seen = true; play(); } }, {threshold: [0, .5]});
    io.observe(svg);
  }
  const ro = new ResizeObserver(() => { const w = Math.round(svg.clientWidth); if (w && w !== W) { L = null; draw(); } });
  ro.observe(root);
  draw();
  PLAYERS.push({root, pause});
}

/* ---- scene 1: one reading through three platforms ---- */
const FLOW = (() => {
  const lanes = [
    {k: 'db', n: 'Databricks', nodes: ['Raw file', 'Bronze\ntable', 'Silver and\nGold', 'MLflow\nmodel', 'Dashboard\nand Genie', 'Act on it?'], box: [0, 3, 'Your lakehouse, open formats', 'Lakehouse'],
      st: ['A JSON file lands in your cloud storage', 'Auto Loader appends it to a Delta table', 'Cleaned, resampled and turned into features', 'Your registered model scores it: risk above 99%', 'It shows on the dashboard, and Genie can answer questions about it', 'It stops here. Acting on it means building an app (Databricks Apps plus Lakebase)']},
    {k: 'pf', n: 'Foundry', nodes: ['Source\nsystems', 'Pipeline', 'Ontology\nobject', 'Model\nand AIP', 'Person\napproves', 'Audit log'],
      st: ['Synced from the sensor historian', 'Pipeline Builder cleans and resamples it', 'It updates the live Component R-104 object', 'Risk score set, and AIP drafts a summary', 'Waiting for a planner to act on the alert', 'Planner clicked Schedule inspection; audit entry written', 'Work order written back to the maintenance system: the loop is closed']},
    {k: 'c3', n: 'C3 AI', nodes: ['Source\nsystems', 'Canonical\nTypes', 'App Types', 'Prebuilt\nmodel', 'Alert and\ncase', 'Work order'], box: [2, 5, 'Prebuilt app: C3 AI Readiness', 'Prebuilt app'],
      st: ['Mapped in from the sensor historian', 'Normalized into canonical Types', 'It fills the Readiness app’s Component Type', 'The prebuilt failure model fires: bearing wear', 'An alert opens a case for reliability engineering', 'Work order drafted, and part HP-2210 located at Depot B']}
  ];
  const ARR = [1, 3.1, 5.3, 7.5, 9.7], DBL = [10, 11.6], HOP = {pf: [12.3, 13.7], c3: [17.8, 19.2]}, A5 = {db: 11.6, pf: 13.7, c3: 19.2}, RET = [14.1, 17.1], dur = 26;
  const caps = [
    [0, 'One vibration reading from aircraft R-104’s hydraulic pump enters all three platforms at the same moment.'],
    [2.6, 'First it lands and gets cleaned: a raw file in an open lakehouse, a synced dataset in Foundry, canonical Types in C3 AI.'],
    [5, 'Next it gets business meaning: a row in a governed table, a live Component object, a field on a prebuilt app’s Type.'],
    [7.3, 'All three score it with the same model logic, so the risk number comes out the same.'],
    [9.9, 'The paths split. Databricks: the insight reaches a dashboard, and acting on it is an app you build.'],
    [12.1, 'Foundry: a planner approves, and the work order is written back to the maintenance system. The loop closes.'],
    [17.5, 'C3 AI: the reading drops into a ready-made workflow, with an alert, a case and a drafted work order.'],
    [19.8, 'Same reading, three endpoints: an insight (Databricks), a closed loop back to the system of record (Foundry), and a finished workflow in a packaged app (C3 AI).']
  ];
  const narr = [
    'Let’s follow one sensor reading, a vibration spike from the hydraulic pump on aircraft R-104, as it enters Databricks, Foundry and C3 AI at the same moment.',
    'First, each platform lands the data and cleans it up. Databricks writes the raw file into open tables in your own cloud storage. Foundry syncs it through a pipeline. And C3 AI maps it into its canonical types.',
    'Next, the reading picks up business meaning. In Databricks, it becomes a row in a governed table. In Foundry, it updates a live object: Component R-104. In C3 AI, it fills a field that the prebuilt app already understands.',
    'Then all three score it, and they get the same answer: better than a ninety-nine percent chance of failure. That’s the first big lesson. The math is a commodity. What matters is what happens next.',
    'In Databricks, the risk lands on a dashboard, and Genie can answer questions about it. But there’s no built-in way to act on it. The approval screen and the write-back to other systems are an app your team builds.',
    'In Foundry, a planner reviews the alert and clicks Schedule inspection. That action is logged, and the work order is written straight back into the maintenance system. The loop closes inside the platform.',
    'In C3 AI, the reading flows into a workflow that already exists for this exact problem: an alert, a case for the reliability team, and a work order with the replacement part already located.',
    'So: one reading, three endpoints. Databricks gives you the insight. Foundry turns it into an action in your systems of record. And C3 AI hands it to a finished application, as long as your problem matches one it already sells.'
  ];
  function layout(W){
    const hz = W >= 640, L = {hz, W, lanes: []};
    if (hz) {
      const lw = 108, sw = (W - lw - 6) / 6, lh = 132; L.bw = Math.min(150, sw - 14); L.bh = 46; L.H = lh * 3 + 6;
      lanes.forEach((_, j) => { const cy = 6 + lh * j + 62; L.lanes.push({cy, pts: lanes[j].nodes.map((__, i) => [lw + sw * (i + .5), cy])}); });
    } else {
      const cw = W / 3, sh = 66; L.cw = cw; L.bw = cw - 30; L.bh = 44; L.H = 40 + sh * 6 + 30;
      lanes.forEach((_, j) => { L.lanes.push({x0: cw * j, pts: lanes[j].nodes.map((__, i) => [cw * j + 4 + L.bw / 2, 40 + sh * i + sh / 2])}); });
    }
    const P = L.lanes[1].pts;
    L.ret = hz ? [[P[5][0], P[5][1] + L.bh / 2], [P[5][0], P[5][1] + 46], [P[0][0], P[5][1] + 46], [P[0][0], P[0][1] + L.bh / 2]]
      : [[P[5][0] + L.bw / 2, P[5][1]], [L.lanes[1].x0 + L.cw - 10, P[5][1]], [L.lanes[1].x0 + L.cw - 10, P[0][1]], [P[0][0] + L.bw / 2, P[0][1]]];
    return L;
  }
  const litAt = (k, i) => i < 5 ? ARR[i] : A5[k];
  function curIdx(k, t){
    let ci = -1;
    for (let i = 0; i < 6; i++) if (t >= litAt(k, i)) ci = i;
    if (k === 'db') ci = Math.min(ci, 4);
    if (k === 'pf' && t >= RET[0]) ci = t >= RET[1] ? 0 : -1;
    return ci;
  }
  function render(t, L, pulse = 0){
    let h = '', toks = '', nd = '';
    const {bw, bh, hz} = L;
    lanes.forEach((ln, j) => {
      const c = COL[ln.k], G = L.lanes[j], P = G.pts, ci = curIdx(ln.k, t);
      h += hz ? TX(0, G.cy + 6, ln.n, {a: 'start', f: c, w: 700, s: 17}) : TX(P[0][0], 24, ln.n, {f: c, w: 700, s: 15});
      if (ln.box) {
        const [a, b, lab, sl] = ln.box, glow = ln.k === 'c3' && t >= A5.c3;
        if (hz) { const x = P[a][0] - bw / 2 - 8, x2 = P[b][0] + bw / 2 + 8; h += RC(x, G.cy - 32, x2 - x, 86, {s: c, so: glow ? 1 : .45, d: '5 5', f: c, fo: glow ? .1 : .04, r: 14}) + TX(x + 10, G.cy + 46, lab, {a: 'start', f: c}); }
        else { const y = P[a][1] - bh / 2 - 7, y2 = P[b][1] + bh / 2 + 21; h += RC(G.x0 + 1, y, L.cw - 24, y2 - y, {s: c, so: glow ? 1 : .45, d: '5 5', f: c, fo: glow ? .1 : .04, r: 12}) + TX(P[0][0], P[b][1] + bh / 2 + 15, sl, {f: c}); }
      }
      for (let i = 0; i < 5; i++) {
        const s = hz ? [P[i][0] + bw / 2, G.cy] : [P[i][0], P[i][1] + bh / 2], e = hz ? [P[i + 1][0] - bw / 2, G.cy] : [P[i][0], P[i + 1][1] - bh / 2];
        if (ln.k === 'db' && i === 4) { h += LN([s, e], {d: '3 5', so: .3}); const f = pr(t, DBL[0], DBL[1]); if (f > 0) h += LN([s, [s[0] + (e[0] - s[0]) * f, s[1] + (e[1] - s[1]) * f]], {s: '#ff5c8a', so: 1, w: 3, d: '6 5'}); }
        else { const on = t >= litAt(ln.k, i + 1); h += LN([s, e], {so: on ? .75 : .25, s: on ? c : '#fff'}); }
      }
      if (ln.k === 'pf' && t >= A5.pf) {
        const op = pr(t, A5.pf, RET[0]);
        h += LN(L.ret, {s: c, so: .9 * op, w: 2.5});
        if (hz) h += TX((P[0][0] + P[5][0]) / 2, G.cy + 63, 'written back to the source system', {f: c, op});
      }
      ln.nodes.forEach((lab, i) => {
        const [x, y] = P[i]; let o = '';
        if (ln.k === 'db' && i === 5) {
          const on = t >= A5.db, pl = on && t >= DBL[1] && pulse > 0 && ci === 4;
          o += RC(x - bw / 2, y - bh / 2, bw, bh, {f: '#071b31', s: '#ff5c8a', so: on ? 1 : .5, d: '5 4', sw: on ? 2.5 + (pl ? pulse * 1.5 : 0) : 1.5});
          o += ML(x, y, on ? 'You build\nthis part' : lab, {f: on ? '#ff5c8a' : '#a9c1d9', w: on ? 700 : null});
          nd += o; return;
        }
        const lit = t >= litAt(ln.k, i), back = ln.k === 'pf' && i === 0 && t >= RET[1], cur = i === ci;
        if (cur && pulse > 0) o += RC(x - bw / 2 - 5, y - bh / 2 - 5, bw + 10, bh + 10, {s: c, so: .55 * pulse, sw: 2, r: 14});
        o += RC(x - bw / 2, y - bh / 2, bw, bh, {f: lit ? mixHex(c, '#11375c', back ? .45 : .22) : '#11375c', s: lit ? c : '#ffffff', so: cur ? 1 : lit ? .7 : .25, sw: cur ? 3 : 1.5});
        o += ML(x, y, lab, {f: lit ? '#fff' : '#a9c1d9', w: cur ? 600 : null});
        nd += o;
      });
      if (hz) {
        if (t >= ARR[3]) h += TX(P[3][0], G.cy - 40, 'risk >99%', {f: c, w: 600, op: pr(t, ARR[3], ARR[3] + .5)});
        if (ln.k === 'c3' && t >= A5.c3) h += TX(P[5][0] + bw / 2, G.cy - 40, 'work order drafted', {a: 'end', f: c, w: 600, op: pr(t, A5.c3, A5.c3 + .5)});
        if (ln.k === 'pf' && t >= RET[1]) h += TX(P[0][0] - bw / 2, G.cy - 40, 'work order created', {a: 'start', f: c, w: 600, op: pr(t, RET[1], RET[1] + .5)});
      }
      let pos = P[0];
      for (let i = 0; i < 4; i++) { const a = 1.5 + 2.2 * i, b = a + 1.6; if (t >= a) pos = t >= b ? P[i + 1] : along([P[i], P[i + 1]], ez(pr(t, a, b))); }
      if (HOP[ln.k] && t >= HOP[ln.k][0]) pos = t >= HOP[ln.k][1] ? P[5] : along([P[4], P[5]], ez(pr(t, HOP[ln.k][0], HOP[ln.k][1])));
      if (ln.k === 'pf' && t >= RET[0]) pos = along([P[5], ...L.ret, P[0]], ez(pr(t, RET[0], RET[1])));
      toks += TK(pos, c, pr(t, .3, .9));
    });
    return h + toks + nd;
  }
  function status(t){
    return lanes.map(ln => {
      let i = -1; ARR.forEach((a, k) => { if (t >= a) i = k; });
      let s = i < 0 ? 'Waiting for the reading' : ln.st[i];
      if (t >= A5[ln.k]) s = ln.st[5];
      if (ln.k === 'pf' && t >= RET[1]) s = ln.st[6];
      return `<div class="${ln.k}"><b>${ln.n}</b>${esc(s)}</div>`;
    }).join('');
  }
  return {dur, caps, narr, layout, render, status, audio: []};
})();

/* ---- scene 2: read, act, build ---- */
const ONTO = (() => {
  const dur = 23;
  const caps = [
    [0, 'Three platforms, three meanings of “ontology”. Watch which way the data moves in each.'],
    [1.5, 'Databricks reads: Genie Ontology maps the word “risk” to the right governed column, then runs the SQL and answers.'],
    [7, 'Foundry acts: the planner’s Action changes the object, and the work order is written back to the maintenance system.'],
    [12.5, 'C3 AI builds: the ML pipeline and the app screen are both generated from the Type definition.'],
    [19, 'Read, act, build: when a vendor says “ontology”, ask which of the three it means.']
  ];
  const narr = [
    'All three vendors now use the word ontology. Watch which way the data moves in each panel, because that tells you what the word really means on each platform.',
    'In Databricks, Genie Ontology is about reading. Someone asks which components are above fifty percent risk. The ontology knows that risk means a specific column in a governed table, so it writes the right SQL and returns the answer. Nothing in the source system changes.',
    'In Foundry, the ontology is about acting. A planner clicks Schedule inspection on the component. The object’s status changes, the work order is written back to the maintenance system, and an audit entry records who did it and when.',
    'In C3 AI, the type system is about building. A developer, or C3 Code, defines the component type once. The machine learning pipeline and the app screen are both generated from that single definition.',
    'Read, act, build. When a vendor says ontology, ask which of these three it means. The answer tells you what the product will actually do for you.'
  ];
  function layout(W){
    const wide = W >= 760, g = 14, pw = wide ? (W - 2 * g) / 3 : W, ph = wide ? 262 : 244;
    return {W, pw, ph, H: wide ? ph : ph * 3 + g * 2, o: [0, 1, 2].map(i => wide ? [i * (pw + g), 0] : [0, i * (ph + g)])};
  }
  function node(cx, cy, w, hh, c, lit, label, sub, subOp){
    let h = RC(cx - w / 2, cy - hh / 2, w, hh, {f: lit ? c : '#11375c', fo: lit ? .2 : 1, s: lit ? c : '#ffffff', so: lit ? .95 : .3, sw: lit ? 2 : 1.5});
    if (sub && subOp > 0) h += TX(cx, cy - 4, label, {w: 600}) + TX(cx, cy + 14, sub, {f: c, op: subOp});
    else h += TX(cx, cy + 5, label, {w: lit ? 600 : null, f: lit ? '#fff' : '#dce8f4'});
    return h;
  }
  function render(t, L){
    const {pw, ph} = L; let h = '', tk = '';
    const frame = (i, k, title, on) => { const [ox, oy] = L.o[i]; return RC(ox, oy, pw, ph, {f: '#0e2f50', s: COL[k], so: on ? .9 : .35, sw: on ? 2 : 1, r: 14}) + TX(ox + 16, oy + 28, title, {a: 'start', f: COL[k], w: 700, s: 15}); };
    const foot = (i, k, s, at) => t >= at ? TX(L.o[i][0] + pw / 2, L.o[i][1] + ph - 12, s, {f: COL[k], op: pr(t, at, at + .6)}) : '';
    { // Databricks: read
      const [ox, oy] = L.o[0], c = COL.db, cx = ox + pw / 2, by = oy + 44, bwid = pw * .88, oyc = oy + 44 + (ph - 64) * .47, tyc = oy + 44 + (ph - 64) * .84, ow = pw * .8, tw = pw * .6, gx = ox + pw * .955;
      h += frame(0, 'db', 'Databricks: Genie Ontology reads', t >= 1.5 && t < 7);
      const bo = pr(t, .2, .8), back = [[cx + tw / 2, tyc], [gx, tyc], [gx, by + 30], [ox + pw * .94, by + 30]];
      h += RC(ox + pw * .06, by, bwid, 52, {f: '#174470', s: c, so: .6, op: bo});
      h += TX(ox + pw * .06 + 12, by + 21, 'Which components are above 50% risk?', {a: 'start', op: bo});
      if (t >= 6.6) h += TX(ox + pw * .06 + 12, by + 41, '→ R-104 hydraulic pump, R-109 APU', {a: 'start', f: c, w: 600, op: pr(t, 6.6, 7.1)});
      h += LN([[cx, by + 52], [cx, oyc - 25]]) + LN([[cx, oyc + 25], [cx, tyc - 23]]);
      if (t >= 5.2) h += LN(back, {s: c, so: .7 * pr(t, 5.2, 5.6)});
      h += node(cx, oyc, ow, 50, c, t >= 3, 'Genie Ontology', '“risk” → component_risk.risk_30d', pr(t, 3.2, 3.8));
      h += node(cx, tyc, tw, 46, c, t >= 5, 'Governed table', 'WHERE risk_30d > 0.5', pr(t, 4.6, 5.2));
      if (t >= 1.8 && t < 3) tk += TK(along([[cx, by + 52], [cx, oyc - 25]], ez(pr(t, 1.8, 3))), c);
      if (t >= 3.9 && t < 5) tk += TK(along([[cx, oyc + 25], [cx, tyc - 23]], ez(pr(t, 3.9, 5))), c);
      if (t >= 5.2 && t < 6.6) tk += TK(along(back, ez(pr(t, 5.2, 6.6))), c);
      h += foot(0, 'db', 'Source data unchanged: a read path', 6.8);
    }
    { // Foundry: act
      const [ox, oy] = L.o[1], c = COL.pf, kx = ox + pw * .06, ky = oy + 48, kw = pw * .52, bx = ox + pw * .80, byy = oy + 87, bw2 = pw * .30, my = oy + ph - 64, mx = ox + pw * .30, mw = pw * .48, ax = ox + pw * .78, aw = pw * .34;
      h += frame(1, 'pf', 'Foundry: the Ontology acts', t >= 7 && t < 12.5);
      const changed = t >= 8.4;
      h += RC(kx, ky, kw, 78, {f: changed ? c : '#174470', fo: changed ? .18 : 1, s: c, so: .9, sw: changed ? 2.5 : 1.5});
      h += TX(kx + 12, ky + 22, 'Component R-104', {a: 'start', w: 700}) + TX(kx + 12, ky + 42, 'Risk >99%', {a: 'start', f: '#dce8f4'}) + TX(kx + 12, ky + 62, changed ? 'Inspection scheduled' : 'In service', {a: 'start', f: changed ? c : '#a9c1d9', w: changed ? 600 : null});
      const pressed = t >= 7.6 && t < 8.8;
      h += RC(bx - bw2 / 2, byy - 24, bw2, 48, {f: pressed ? c : 'none', s: c, so: 1, sw: 2, r: 24});
      h += ML(bx, byy, 'Schedule\ninspection', {f: pressed ? '#0a2540' : c, w: 600});
      if (t >= 7.6 && t < 8.7) { const k = pr(t, 7.6, 8.7); h += `<circle cx="${n1(bx)}" cy="${n1(byy)}" r="${n1(26 + 22 * k)}" fill="none" stroke="${c}" stroke-width="2" opacity="${Math.round((1 - k) * 100) / 100}"/>`; }
      h += LN([[bx - bw2 / 2, byy], [kx + kw, byy]], {s: c, so: t >= 7.6 ? .8 : .3});
      h += LN([[mx, ky + 78], [mx, my - 23]]) + LN([[mx + mw / 2, my], [ax - aw / 2, my]]);
      h += node(mx, my, mw, 46, c, t >= 10.6, 'Maintenance system', 'WO-88300 created', pr(t, 10.7, 11.3));
      h += node(ax, my, aw, 46, c, t >= 12.3, 'Audit log', 'entry written', pr(t, 12.4, 13));
      if (t >= 8.8 && t < 10.6) tk += TK(along([[mx, ky + 78], [mx, my - 23]], ez(pr(t, 8.8, 10.6))), c);
      if (t >= 11.2 && t < 12.3) tk += TK(along([[mx + mw / 2, my], [ax - aw / 2, my]], ez(pr(t, 11.2, 12.3))), c);
      h += foot(1, 'pf', 'The decision lands in the system of record', 12.4);
    }
    { // C3: build
      const [ox, oy] = L.o[2], c = COL.c3, kx = ox + pw * .06, ky = oy + 46, kw = pw * .88, px = ox + pw * .27, pyy = oy + ph - 64, pwd = pw * .42, axx = ox + pw * .75, ay = oy + ph - 70, aw = pw * .40;
      h += frame(2, 'c3', 'C3 AI: Types build', t >= 12.5 && t < 19);
      const lines = ['entity type Component {', '  riskScore: double', '}'], total = lines.join('').length; let nn = Math.floor(pr(t, 12.7, 15) * total);
      h += RC(kx, ky, kw, 74, {f: '#061a30', s: c, so: .6});
      lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, nn)); nn -= l.length; if (s) h += TX(kx + 12, ky + 22 + i * 19, s, {a: 'start', m: 1, f: i === 1 ? c : '#dce8f4'}); });
      h += LN([[px, ky + 74], [px, pyy - 23]], {s: t >= 15.1 ? c : '#fff', so: t >= 15.1 ? .7 : .3}) + LN([[axx, ky + 74], [axx, ay - 36]], {s: t >= 16.6 ? c : '#fff', so: t >= 16.6 ? .7 : .3}) + LN([[px + pwd / 2, pyy], [axx - aw / 2, pyy]]);
      h += node(px, pyy, pwd, 46, c, t >= 16.3, 'ML pipeline', 'riskScore computed', pr(t, 16.5, 17.1));
      const al = t >= 17.6;
      h += RC(axx - aw / 2, ay - 36, aw, 72, {f: al ? c : '#11375c', fo: al ? .18 : 1, s: al ? c : '#fff', so: al ? .95 : .3, sw: al ? 2 : 1.5});
      h += TX(axx, ay - 16, 'App screen', {w: 600, f: al ? '#fff' : '#dce8f4'});
      if (t >= 18.6) { const o = pr(t, 18.6, 19.2); h += TX(axx, ay + 6, 'R-104  >99%', {m: 1, op: o}) + TX(axx, ay + 25, 'R-109  >99%', {m: 1, op: o}); }
      if (t >= 15.1 && t < 16.3) tk += TK(along([[px, ky + 74], [px, pyy - 23]], ez(pr(t, 15.1, 16.3))), c);
      if (t >= 16.6 && t < 17.6) tk += TK(along([[axx, ky + 74], [axx, ay - 36]], ez(pr(t, 16.6, 17.6))), c);
      if (t >= 17.8 && t < 18.6) tk += TK(along([[px + pwd / 2, pyy], [axx - aw / 2, pyy]], ez(pr(t, 17.8, 18.6))), c);
      h += foot(2, 'c3', 'Apps and models compile against the Types', 19);
    }
    return h + tk;
  }
  return {dur, caps, narr, layout, render, audio: []};
})();

/* narration clips: file and length in seconds, one per caption segment */
const NARR_AUDIO = {
  flow: [{f: 'audio/flow-1.mp3', d: 11.65}, {f: 'audio/flow-2.mp3', d: 15.07}, {f: 'audio/flow-3.mp3', d: 17.48}, {f: 'audio/flow-4.mp3', d: 13.48}, {f: 'audio/flow-5.mp3', d: 13.48}, {f: 'audio/flow-6.mp3', d: 12.67}, {f: 'audio/flow-7.mp3', d: 13.4}, {f: 'audio/flow-8.mp3', d: 15.73}],
  onto: [{f: 'audio/onto-1.mp3', d: 9.8}, {f: 'audio/onto-2.mp3', d: 18.83}, {f: 'audio/onto-3.mp3', d: 15.31}, {f: 'audio/onto-4.mp3', d: 14.76}, {f: 'audio/onto-5.mp3', d: 10.68}]
};
if (NARR_AUDIO.flow.length === FLOW.caps.length) FLOW.audio = NARR_AUDIO.flow;
if (NARR_AUDIO.onto.length === ONTO.caps.length) ONTO.audio = NARR_AUDIO.onto;

/* ---------- boot ---------- */
renderSpan(); drawVenn(); renderPicker(); renderLab(); renderRes();
makePlayer($('#vFlow'), FLOW); makePlayer($('#vOnto'), ONTO);
}
