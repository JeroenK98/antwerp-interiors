// Antwerp Interiors: page behaviour.

import { Stage } from './stage.js';
import { selectObjects } from './compose.js';
import { PLATES, CASES, ROMAN, YEARS, PLATE_NO, PLATE_ROMAN, GROUP_NAMES, NOTES } from './content.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (v) => (v == null ? '–' : v < 1 && v > 0 ? '<1' : Math.round(v));
const THRESHOLDS = [25, 33, 50, 75];
const CLUSTER_NAMES = { 1: 'Modest', 2: 'Middling', 3: 'Ample' };
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const ROOM_KIND = { salon: 'salon', front: 'voorkamer (front room)', dining: 'dining room', room: 'other living room (kamer)', bedroom: 'room entered as a bedroom' };

const state = { year: '1880', cluster: '2', t: 33, inv: false, selected: null, prev: null };

async function load(name) {
  const r = await fetch(`data/${name}`);
  if (!r.ok) throw new Error(`Could not load ${name}`);
  return r.json();
}

let DATA, A4, CL, ARCH, ROOMTYPES, OBJ, stage;

init().catch((e) => {
  console.error(e);
  const p = document.createElement('p');
  p.style.cssText = 'text-align:center;color:#7A2E28;padding:1rem';
  p.textContent = 'The rooms could not be drawn: ' + e.message;
  $('#room')?.prepend(p);
});

async function init() {
  [DATA, A4, CL, ARCH, ROOMTYPES] = await Promise.all([load('objects.json'), load('appendix4.json'), load('clusters.json'), load('archive_rooms.json'), load('room_types.json')]);
  OBJ = Object.fromEntries(DATA.objects.map((o) => [o.id, o]));
  readHash();
  const labels = Object.fromEntries(DATA.objects.map((o) => [o.id, `${o.en} (${o.nl})`]));
  stage = new Stage($('#stage'), DATA, {
    labels,
    onSelect: (id) => openSheet(id),
    onHover: (id) => hoverList(id),
  });
  buildYearRule();
  buildDoors();
  buildThreshold();
  $('#inv-toggle').addEventListener('change', (e) => { state.inv = e.target.checked; renderRoom(); });
  $('#copy-link').addEventListener('click', copyLink);
  $('#sheet-close').addEventListener('click', closeSheet);
  $('#scrim').addEventListener('click', closeSheet);
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', () => { if (readHash()) renderRoom(); });
  renderRoom({ instant: true });
  buildClusters();
  buildPlates();
  buildArchive();
  buildRoomTypes();
  buildGapCharts();
  buildGallery();
  observeNav();
}

// ------------------------------------------------------------------ state and URL
function readHash() {
  const m = location.hash.match(/^#\/(1835|1880|1912)\/(I{1,3})(?:\?t=(\d+))?/);
  if (!m) return false;
  state.year = m[1];
  state.cluster = String(m[2].length);
  if (m[3] && THRESHOLDS.includes(Number(m[3]))) state.t = Number(m[3]);
  return true;
}
function plateHash(y = state.year, c = state.cluster, t = state.t) {
  return `#/${y}/${ROMAN[c]}${t !== 33 ? `?t=${t}` : ''}`;
}
function setState(patch) {
  state.prev = { year: state.year, cluster: state.cluster };
  Object.assign(state, patch);
  history.replaceState(null, '', plateHash());
  renderRoom();
}

// ------------------------------------------------------------------ controls
function buildYearRule() {
  const el = $('#yearrule');
  const pos = (y) => ((Number(y) - 1835) / (1912 - 1835)) * 100;
  for (const y of YEARS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stop';
    b.tabIndex = -1;
    b.style.left = `calc(1.4rem + (100% - 2.8rem) * ${pos(y) / 100})`;
    b.innerHTML = `<span class="tick"></span><span class="y">${y}</span>`;
    b.addEventListener('click', () => setState({ year: y }));
    el.appendChild(b);
  }
  const knob = $('.knob', el);
  const place = (p) => { knob.style.left = `calc(1.4rem + (100% - 2.8rem) * ${p / 100})`; };
  el._place = place;
  // dragging snaps to the nearest benchmark year
  let dragging = false;
  const toYear = (clientX) => {
    const r = el.getBoundingClientRect();
    const inner = r.width - 2 * parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.4;
    const p = Math.max(0, Math.min(100, ((clientX - r.left - (r.width - inner) / 2) / inner) * 100));
    return { p, year: YEARS.reduce((a, y) => (Math.abs(pos(y) - p) < Math.abs(pos(a) - p) ? y : a), YEARS[0]) };
  };
  knob.addEventListener('pointerdown', (e) => { dragging = true; el.classList.add('dragging'); knob.setPointerCapture(e.pointerId); });
  knob.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const { p, year } = toYear(e.clientX);
    place(p);
    if (year !== state.year) setState({ year });
  });
  const end = () => { if (!dragging) return; dragging = false; el.classList.remove('dragging'); place(pos(state.year)); };
  knob.addEventListener('pointerup', end);
  knob.addEventListener('pointercancel', end);
  el.addEventListener('keydown', (e) => {
    const i = YEARS.indexOf(state.year);
    if (['ArrowRight', 'ArrowUp'].includes(e.key) && i < 2) { e.preventDefault(); setState({ year: YEARS[i + 1] }); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key) && i > 0) { e.preventDefault(); setState({ year: YEARS[i - 1] }); }
    if (e.key === 'Home') { e.preventDefault(); setState({ year: '1835' }); }
    if (e.key === 'End') { e.preventDefault(); setState({ year: '1912' }); }
  });
}

function buildDoors() {
  const el = $('#doors');
  for (const c of ['1', '2', '3']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'door';
    b.dataset.c = c;
    b.innerHTML = `<span class="roman">${ROMAN[c]}</span><span class="lbl">${CLUSTER_NAMES[c]}</span>`;
    b.setAttribute('aria-label', `Cluster ${ROMAN[c]}`);
    b.addEventListener('click', () => setState({ cluster: c }));
    el.appendChild(b);
  }
}

function buildThreshold() {
  const el = $('#threshold');
  for (const t of THRESHOLDS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.t = t;
    b.textContent = t === 33 ? 'a third' : t === 25 ? 'a quarter' : t === 50 ? 'half' : 'three quarters';
    b.addEventListener('click', () => setState({ t }));
    el.appendChild(b);
  }
}

function onKey(e) {
  if (e.key === 'Escape' && $('#sheet').classList.contains('open')) { closeSheet(); return; }
  if (e.target.closest('input, textarea, select, .yearrule') || e.metaKey || e.ctrlKey || e.altKey) return;
  const roomVisible = (() => { const r = $('#room').getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3; })();
  if (!roomVisible) return;
  if (['1', '2', '3'].includes(e.key)) setState({ cluster: e.key });
  const i = YEARS.indexOf(state.year);
  if (e.key === 'ArrowRight' && i < 2 && !e.target.closest('.obj')) setState({ year: YEARS[i + 1] });
  if (e.key === 'ArrowLeft' && i > 0 && !e.target.closest('.obj')) setState({ year: YEARS[i - 1] });
}

// ------------------------------------------------------------------ the room
function renderRoom(opts = {}) {
  const { year: y, cluster: c, t } = state;
  const rule = $('#yearrule');
  rule.setAttribute('aria-valuenow', y);
  rule.setAttribute('aria-valuetext', y);
  rule._place(((Number(y) - 1835) / 77) * 100);
  rule.querySelectorAll('.stop').forEach((b) => b.setAttribute('aria-current', b.textContent.trim() === y ? 'true' : 'false'));
  $('#doors').querySelectorAll('.door').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === c ? 'true' : 'false'));
  $('#threshold').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.t) === t ? 'true' : 'false'));

  const room = stage.render(y, c, t, opts);
  state.room = room;
  const key = `${y}-${c}`;
  const pl = PLATES[key];
  const no = PLATE_NO(y, c);
  const nRooms = DATA.rooms_n[y][c];
  $('#plate-caption').innerHTML = `<span class="pl">Plate <span class="roman">${PLATE_ROMAN[no - 1]}</span> · Cluster <span class="roman">${ROMAN[c]}</span> · ${y}</span><span class="ttl">${esc(pl.title)}</span><span class="src">Composite of ${nRooms} representative rooms; objects recorded in at least ${t === 33 ? 'one in three' : `${t} per cent`} of them. Architecture and arrangement are illustrative.</span>`;
  $('#stage').setAttribute('aria-label', `Plate ${no}: a composite ${y} room of cluster ${ROMAN[c]}, ${pl.title}`);

  // commentary
  const rt = ROOMTYPES[y][c];
  const kinds = Object.entries(rt.kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${ROOM_KIND[k] || k}`).join(', ');
  $('#commentary').innerHTML = `<p class="plate-kicker">Plate ${PLATE_ROMAN[no - 1]} · Cluster ${ROMAN[c]} · ${y}</p><h3 class="plate-title" style="border:0;color:var(--ink);font-variant-caps:normal;letter-spacing:0;font-size:1.35rem;padding:0">${esc(pl.title)}</h3>`
    + pl.text.map((p) => `<p>${p}</p>`).join('')
    + `<p class="basis">Representative rooms: ${kinds}.</p>`;

  // ledger
  $('#ledger').innerHTML = ledger(y, c, t);
  $('#ledger-h').textContent = y === '1835' ? (c === '1' ? 'Compared with Cluster II' : `Compared with Cluster ${ROMAN[Number(c) - 1]}`) : `Since ${YEARS[YEARS.indexOf(y) - 1]}`;

  // object list
  const sel = room.selection;
  const ids = Object.keys(sel).sort((a, b) => sel[b].share - sel[a].share);
  $('#objlist').innerHTML = ids.map((id) => `<li data-id="${id}" class="${room.notDrawn.includes(id) ? 'nd' : ''}"><button type="button" data-id="${id}">${esc(OBJ[id].en)}</button><span class="pct">${pct(sel[id].share)}%</span></li>`).join('')
    + (room.notDrawn.length ? `<li style="grid-column:1/-1;columns:auto;font-size:.78rem;color:var(--ink-3);display:block;margin-top:.4rem">Greyed: recorded but not drawn for lack of space.</li>` : '');
  $('#objlist').querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => openSheet(b.dataset.id));
    b.addEventListener('mouseenter', () => stage.highlight(b.dataset.id, 'is-hover'));
    b.addEventListener('mouseleave', () => stage.highlight(null, 'is-hover'));
    b.addEventListener('focus', () => stage.highlight(b.dataset.id, 'is-hover'));
    b.addEventListener('blur', () => stage.highlight(null, 'is-hover'));
  });
  $('#ledger').querySelectorAll('.obj-link').forEach((b) => b.addEventListener('click', () => openSheet(b.dataset.id)));

  // inventory view
  const inv = $('#inventory');
  inv.hidden = !state.inv;
  $('#stage').style.display = state.inv ? 'none' : '';
  if (state.inv) inv.innerHTML = inventoryText(y, c, room);

  if (state.selected && $('#sheet').classList.contains('open')) openSheet(state.selected, true);
}

function ledger(y, c, t) {
  let other, label;
  if (y === '1835') { other = { y, c: c === '1' ? '2' : String(Number(c) - 1) }; }
  else other = { y: YEARS[YEARS.indexOf(y) - 1], c };
  const a = selectObjects(DATA, other.y, other.c, t);
  const b = selectObjects(DATA, y, c, t);
  const link = (id) => `<button type="button" class="obj-link" data-id="${id}">${esc(OBJ[id].en.toLowerCase())}</button>`;
  let plus = Object.keys(b).filter((id) => !a[id]);
  let minus = Object.keys(a).filter((id) => !b[id]);
  if (y === '1835' && c === '1') [plus, minus] = [[], plus.length ? [] : []];
  const sortBy = (sel) => (p, q) => sel[q].share - sel[p].share;
  plus.sort(sortBy(b)); minus.sort(sortBy(a));
  let html = '';
  if (y === '1835' && c === '1') {
    const up = Object.keys(a).filter((id) => !b[id]).sort(sortBy(a));
    const down = Object.keys(b).filter((id) => !a[id]).sort(sortBy(b));
    html += up.length ? `<p class="minus"><span class="sign">+</span>Cluster II adds ${up.map(link).join(', ')}</p>` : '';
    html += down.length ? `<p class="minus"><span class="sign">−</span>and lacks ${down.map(link).join(', ')}</p>` : '';
    return html || '<p>The same objects as in Cluster II at this threshold.</p>';
  }
  html += plus.length ? `<p class="plus"><span class="sign">+</span>${plus.map(link).join(', ')}</p>` : '<p class="plus"><span class="sign">+</span><i>nothing new</i></p>';
  html += minus.length ? `<p class="minus"><span class="sign">−</span>${minus.map(link).join(', ')}</p>` : '<p class="minus"><span class="sign">−</span><i>nothing gone</i></p>';
  if (y === '1912' && minus.length) html += '<p class="caveat">Objects missing in 1912 may be under-recorded rather than gone: the notaries bundled cheap goods into single lots.</p>';
  return html;
}

function hoverList(id) {
  $('#objlist').querySelectorAll('li').forEach((li) => li.classList.toggle('is-hover', li.dataset.id === id));
}

function words(n) {
  n = Math.round(n || 1);
  return n <= 12 ? NUM[n] : String(n);
}

function inventoryText(y, c, room) {
  const sel = room.selection;
  const ids = Object.keys(sel).sort((a, b) => order(a) - order(b));
  const items = ids.map((id) => {
    const o = OBJ[id], p = sel[id];
    const n = p.count && p.count > 1 && /s$/.test(o.en) ? words(p.count) + ' ' : '';
    const mats = Object.keys(p.materials || {}).slice(0, 2).join('; ');
    return `<li>${n ? n.charAt(0).toUpperCase() + n.slice(1) : ''}${n ? o.en.toLowerCase() : o.en} <span class="nl">(${esc(o.nl)})</span>${mats ? ` <span class="gl">— recorded as ${esc(mats)}</span>` : ''} <span class="gl">· ${pct(p.share)}% of rooms</span></li>`;
  });
  return `<p class="inv-head">Plate ${PLATE_ROMAN[PLATE_NO(y, c) - 1]} · Cluster ${ROMAN[c]} · ${y}</p><p class="inv-warn">Composite reconstruction: not a transcription of any inventory. Each line is an object recorded in at least ${state.t} per cent of the cluster’s representative rooms, with the materials the notaries most often noted.</p><ol>${items.join('')}</ol>`;
}
const GROUP_ORDER = Object.keys(GROUP_NAMES);
function order(id) { return GROUP_ORDER.indexOf(OBJ[id].group) * 100 + DATA.objects.findIndex((o) => o.id === id); }

function copyLink() {
  const url = location.origin + location.pathname + plateHash();
  const done = () => { const b = $('#copy-link'); const t = b.textContent; b.textContent = 'Link copied'; setTimeout(() => (b.textContent = t), 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => prompt('Copy this link:', url));
  else prompt('Copy this link:', url);
}

// ------------------------------------------------------------------ the object sheet
function openSheet(id, keep = false) {
  const o = OBJ[id];
  if (!o) return;
  state.selected = id;
  stage.highlight(id);
  $('#objlist').querySelectorAll('li').forEach((li) => li.classList.toggle('is-selected', li.dataset.id === id));
  const { year: y, cluster: c } = state;
  const here = DATA.presence[y]?.[id]?.[c];
  const a4 = o.a4 || {};
  let h = `<p class="kicker">${esc(GROUP_NAMES[o.group] || '')}</p><h2 id="sheet-title">${esc(o.en)}</h2><p class="term">${esc(o.nl)}</p>`;
  if (here) {
    h += `<p>In Plate ${PLATE_ROMAN[PLATE_NO(y, c) - 1]} (Cluster ${ROMAN[c]}, ${y}) this object was recorded in <b>${pct(here.share)} per cent</b> of the representative rooms (${here.rooms} of ${DATA.rooms_n[y][c]})${here.count > 1 ? `, usually ${words(here.count)} to a room` : ''}.</p>`;
    const m = Object.entries(here.materials || {});
    if (m.length) h += `<p class="note">Materials noted: ${m.map(([k, n]) => `<i>${esc(k.replace(/^[,;.\s]+|[,;.\s]+$/g, '').replace(/\./g, ', '))}</i> (${n})`).join(', ')}.</p>`;
    if (here.orig?.length) h += `<p class="orig">As the notaries wrote it: ${here.orig.slice(0, 5).map((w) => `<span>${esc(w)}</span>`).join('; ')}.</p>`;
  } else {
    h += `<p>Not recorded in the representative rooms of Cluster ${ROMAN[c]} in ${y}.</p>`;
  }
  if (NOTES[id]) h += `<p class="note">${esc(NOTES[id])}</p>`;
  if (o.note) h += `<p class="note">${esc(o.note)}</p>`;

  h += `<h3>In the room</h3><p class="note">Share of representative rooms holding it, from the probate databases.</p>`;
  h += dotplot((yy, cc) => DATA.presence[yy]?.[id]?.[cc]?.share ?? 0, y, c);

  const hasA4 = Object.values(a4).some((v) => v.length);
  h += `<h3>In the household</h3>`;
  if (hasA4) {
    h += `<p class="note">Share of households owning at least one, anywhere in the house (thesis, Appendix 4).</p>`;
    const main = {};
    for (const yy of YEARS) main[yy] = (a4[yy] || [])[0];
    h += dotplot((yy, cc) => main[yy]?.pct[Number(cc) - 1] ?? null, y, c);
    const lines = YEARS.flatMap((yy) => (a4[yy] || []).map((r) => `<tr><td>${yy}</td><td><i>${esc(r.term)}</i></td><td>${pct(r.pct[0])}</td><td>${pct(r.pct[1])}</td><td>${pct(r.pct[2])}</td></tr>`));
    h += `<div class="table-wrap" style="margin:.8rem 0"><table class="data"><thead><tr><th>Year</th><th>Term</th><th>I</th><th>II</th><th>III</th></tr></thead><tbody>${lines.join('')}</tbody><tfoot><tr><td colspan="5">Per cent of households. Tables A4.1–A4.3. Terms are listed only where at least one cluster reached 25 per cent.</td></tr></tfoot></table></div>`;
  } else {
    h += `<p class="note">This object does not appear in Appendix 4, which lists only objects owned by at least a quarter of the households in one cluster.</p>`;
  }
  $('#sheet-body').innerHTML = h;
  const sheet = $('#sheet');
  if (!keep) {
    state.lastFocus = document.activeElement;
    sheet.classList.add('open');
    if (matchMedia('(max-width: 64em)').matches) $('#scrim').classList.add('open');
    sheet.focus({ preventScroll: true });
  }
}

function closeSheet() {
  $('#sheet').classList.remove('open');
  $('#scrim').classList.remove('open');
  state.selected = null;
  stage.highlight(null);
  $('#objlist').querySelectorAll('li').forEach((li) => li.classList.remove('is-selected'));
  state.lastFocus?.focus?.({ preventScroll: true });
}

function dotplot(get, y, c) {
  const W = 360, H = 150, L = 34, R = 12, T = 12, B = 26;
  const x = (i) => L + ((W - L - R) * (i + 0.5)) / 3;
  const yv = (v) => T + (H - T - B) * (1 - v / 100);
  let s = `<svg class="dotplot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dot plot by year and cluster">`;
  for (const g of [0, 50, 100]) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${yv(g)}" y2="${yv(g)}"/><text x="${L - 6}" y="${yv(g) + 4}" text-anchor="end" class="yr">${g}%</text>`;
  YEARS.forEach((yy, i) => {
    s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" class="yr">${yy}</text>`;
    const vals = ['1', '2', '3'].map((cc) => get(yy, cc));
    const known = vals.filter((v) => v != null);
    if (known.length) s += `<line class="conn" x1="${x(i)}" x2="${x(i)}" y1="${yv(Math.min(...known))}" y2="${yv(Math.max(...known))}"/>`;
    ['1', '2', '3'].forEach((cc, j) => {
      const v = vals[j];
      if (v == null) return;
      const isNow = yy === y && cc === c;
      s += `<circle class="c${cc}${isNow ? ' now' : ''}" cx="${x(i) + (j - 1) * 9}" cy="${yv(v)}" r="${isNow ? 5.5 : 4.2}"><title>${yy}, Cluster ${ROMAN[cc]}: ${pct(v)}%</title></circle>`;
    });
  });
  s += '</svg><p class="legend-c"><span class="k1">Cluster I</span><span class="k2">II</span><span class="k3">III</span></p>';
  return s;
}

// ------------------------------------------------------------------ clusters
function buildClusters() {
  const tabs = $('#cluster-years');
  let year = '1835';
  const draw = () => {
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === year ? 'true' : 'false'));
    const d = CL[year];
    const desc = {
      1: 'The modest households: artisans, shopkeepers, small traders and clerks, in few rooms with little to spare.',
      2: 'The middling households: a house with a kitchen, some fine furniture, often a servant.',
      3: 'The ample households: rentiers, merchants and professionals in large houses with servants.',
    };
    $('#cluster-cards').innerHTML = ['1', '2', '3'].map((c) => {
      const x = d[c];
      return `<article class="cluster-card"><h3><span class="roman">${ROMAN[c]}</span>${CLUSTER_NAMES[c]}</h3><p>${desc[c]}</p><dl>
        <dt>Households</dt><dd>${x.n}</dd>
        <dt>Rooms, mean</dt><dd>${x.rooms.toLocaleString('en-GB')}</dd>
        <dt>Movables, median</dt><dd>${x.movables_median.toLocaleString('en-GB')} fr.</dd>
        <dt>Kept servants</dt><dd>${x.servants}%</dd>
        <dt>Had a kitchen</dt><dd>${x.kitchen}%</dd>
        <dt>Had a bedroom</dt><dd>${x.bedroom}%</dd>
        <dt>Had a salon</dt><dd>${x.salon}%</dd>
        <dt>Owned real estate</dt><dd>${x.property ?? '–'}%</dd>
      </dl></article>`;
    }).join('');
  };
  for (const y of YEARS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = y;
    b.addEventListener('click', () => { year = y; draw(); });
    tabs.appendChild(b);
  }
  draw();
}

// ------------------------------------------------------------------ nine plates
function buildPlates() {
  const g = $('#plates-grid');
  let html = '<div class="corner"></div>' + YEARS.map((y) => `<div class="colhead">${y}</div>`).join('');
  for (const c of ['1', '2', '3']) {
    html += `<div class="rowhead">Cluster <span class="roman">${ROMAN[c]}</span></div>`;
    for (const y of YEARS) {
      const no = PLATE_NO(y, c);
      html += `<a class="thumb" href="${plateHash(y, c, 33)}" data-y="${y}" data-c="${c}"><svg class="plate-svg" aria-hidden="true"></svg><span class="cap"><span class="n">Plate ${PLATE_ROMAN[no - 1]}</span><span class="t">${esc(PLATES[`${y}-${c}`].title)}</span></span></a>`;
    }
  }
  g.innerHTML = html;
  // draw lazily as the grid scrolls into view
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const a = e.target;
      const st = new Stage($('svg', a), DATA, { interactive: false });
      st.render(a.dataset.y, a.dataset.c, 33, { instant: true });
    }
  }, { rootMargin: '400px' });
  g.querySelectorAll('.thumb').forEach((a) => {
    io.observe(a);
    a.addEventListener('click', (e) => {
      e.preventDefault();
      setState({ year: a.dataset.y, cluster: a.dataset.c, t: 33 });
      $('#room').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
}

// ------------------------------------------------------------------ archive rooms
function buildArchive() {
  const nav = $('#case-nav');
  const caseStage = new Stage($('#case-stage'), DATA, { interactive: false });
  let cur = ARCH[0].key, roomIdx = 0;
  const draw = () => {
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === cur ? 'true' : 'false'));
    const a = ARCH.find((x) => x.key === cur);
    const meta = CASES[cur];
    const room = a.rooms[Math.min(roomIdx, a.rooms.length - 1)];
    // selection from the notary's entries only
    const sel = {};
    for (const it of room.items) {
      for (const id of it.concepts) {
        if (!sel[id]) sel[id] = { share: 100, count: 0, materials: {} };
        sel[id].count += it.n || 1;
        if (it.material) sel[id].materials[it.material] = (sel[id].materials[it.material] || 0) + 1;
      }
    }
    const r = caseStage.render(a.year, String(a.cluster), 0, { selection: sel, instant: true });
    $('#case-stage').setAttribute('aria-label', `Drawing of the room “${room.orig}” from the inventory of ${meta.name}`);
    $('#case-rooms').innerHTML = a.rooms.length > 1
      ? 'Room: ' + a.rooms.map((rm, i) => `<button type="button" class="linkbtn" data-i="${i}" ${i === roomIdx ? 'aria-current="true" style="color:var(--ink);text-decoration:none"' : ''}><i>${esc(rm.orig)}</i></button>`).join(' · ')
      : '';
    $('#case-rooms').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { roomIdx = Number(b.dataset.i); draw(); }));
    const house = a.house.filter((h) => !['linen', 'valuables', 'other'].includes(h.kind)).map((h) => `<span>${esc(h.orig)}</span>`).join(' · ');
    $('#case-text').innerHTML = `<h3 id="case-title">${esc(meta.name)}</h3><p class="who">${esc(meta.place)}. ${meta.who}</p>`
      + meta.text.map((p) => `<p>${p}</p>`).join('')
      + `<div class="transcript"><p class="room-name"><i>${esc(room.orig)}</i>${room.value ? ` <span class="v">· appraised at ${Math.round(room.value).toLocaleString('en-GB')} fr.</span>` : ''}</p><ul>${room.items.filter((it, i, arr) => arr.findIndex((z) => z.orig === it.orig) === i).map((it) => `<li>${esc(it.orig)}</li>`).join('')}</ul></div>`
      + `<p class="house-list"><span class="sc">The house, as the notary walked it:</span> ${house}</p>`
      + `<p class="ref">${esc(meta.ref)}</p>`
      + (r.notDrawn.length ? `<p class="ref">Recorded but not drawn: ${r.notDrawn.map((id) => OBJ[id].en.toLowerCase()).join(', ')}.</p>` : '');
  };
  for (const a of ARCH) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.k = a.key;
    b.innerHTML = `${esc(CASES[a.key].name)}<span class="yr">${a.year}</span>`;
    b.addEventListener('click', () => { cur = a.key; roomIdx = 0; draw(); });
    nav.appendChild(b);
  }
  draw();
}

// ------------------------------------------------------------------ method table
function buildRoomTypes() {
  const kinds = ['salon', 'front', 'dining', 'room', 'bedroom'];
  let h = `<caption>Representative rooms by the name the notary gave them</caption><thead><tr><th></th>${YEARS.map((y) => `<th colspan="3">${y}</th>`).join('')}</tr><tr><th>Room</th>${YEARS.map(() => '<th>I</th><th>II</th><th>III</th>').join('')}</tr></thead><tbody>`;
  for (const k of kinds) {
    h += `<tr><td>${esc(ROOM_KIND[k])}</td>${YEARS.map((y) => ['1', '2', '3'].map((c) => `<td>${ROOMTYPES[y][c].kinds[k] || '–'}</td>`).join('')).join('')}</tr>`;
  }
  h += `<tr><td><b>Rooms</b></td>${YEARS.map((y) => ['1', '2', '3'].map((c) => `<td><b>${ROOMTYPES[y][c].n}</b></td>`).join('')).join('')}</tr></tbody>`;
  h += `<tfoot><tr><td colspan="10">Households without any furnished living room in the inventory are not counted.</td></tr></tfoot>`;
  $('#roomtypes').innerHTML = h;
}

// ------------------------------------------------------------------ conclusion charts
function buildGapCharts() {
  const pick = [['pendule', 'Mantel clock', 'pendule'], ['tapijt', 'Carpet', 'tapijt'], ['fauteuil', 'Armchair', 'fauteuil'], ['schilderij', 'Painting', 'schilderij'], ['lavabo', 'Washstand', 'lavabo'], ['sofa', 'Sofa', 'sofa']];
  const find = (y, term) => A4[y].find((r) => r.obj.replace(/-$/, '') === term);
  const html = pick.map(([term, en, nl]) => {
    const W = 260, H = 150, L = 30, R = 16, T = 10, B = 24;
    const x = (i) => L + ((W - L - R) * i) / 2;
    const yv = (v) => T + (H - T - B) * (1 - v / 100);
    let s = `<svg class="dotplot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${en}: households owning one, by cluster, 1835 to 1912">`;
    for (const g of [0, 50, 100]) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${yv(g)}" y2="${yv(g)}"/><text x="${L - 5}" y="${yv(g) + 4}" text-anchor="end">${g}</text>`;
    YEARS.forEach((y, i) => { s += `<text x="${x(i)}" y="${H - 5}" text-anchor="middle" class="yr">${y}</text>`; });
    for (const c of [1, 2, 3]) {
      const pts = YEARS.map((y, i) => { const r = find(y, term); return r ? [x(i), yv(r[`c${c}`])] : null; });
      const segs = pts.filter(Boolean);
      if (segs.length > 1) s += `<polyline fill="none" stroke="${c === 3 ? 'var(--ink)' : c === 2 ? 'var(--ink-3)' : 'var(--ink-2)'}" stroke-width="${c === 3 ? 1.6 : 1.1}" ${c === 1 ? 'stroke-dasharray="3 2"' : ''} points="${segs.map((p) => p.join(',')).join(' ')}"/>`;
      pts.forEach((p, i) => { if (p) { const r = find(YEARS[i], term); s += `<circle class="c${c}" cx="${p[0]}" cy="${p[1]}" r="4"><title>${YEARS[i]}, Cluster ${ROMAN[c]}: ${r[`c${c}`]}%</title></circle>`; } });
    }
    s += '</svg>';
    return `<figure class="gapchart" style="margin:0"><h4>${en} <span class="nl" style="color:var(--ink-3);font-size:.9em">(${nl})</span></h4><p class="t">Per cent of households owning one</p>${s}</figure>`;
  }).join('');
  $('#gapcharts').innerHTML = html + `<p class="legend-c" style="grid-column:1/-1;justify-content:center"><span class="k1">Cluster I</span><span class="k2">Cluster II</span><span class="k3">Cluster III</span><span style="color:var(--ink-3)">Source: Tables A4.1–A4.3.</span></p>`;
}

// ------------------------------------------------------------------ gallery
async function buildGallery() {
  let items = [];
  try { items = await load('gallery.json'); } catch { /* gallery not yet available */ }
  $('#gallery').innerHTML = items.map((g) => `<figure><a href="${esc(g.page)}"><img src="assets/sources/${esc(g.img)}" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"></a><figcaption><span>${esc(g.artist)}</span>, <span class="w">${esc(g.title)}</span>, ${esc(g.date)}. ${esc(g.note || '')}<span class="cr">${esc(g.collection)} · ${esc(g.licence)}, via Wikimedia Commons</span></figcaption></figure>`).join('');
}

// ------------------------------------------------------------------ navigation state
function observeNav() {
  const links = [...document.querySelectorAll('.masthead nav a')];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) links.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${e.target.id}` ? 'true' : 'false'));
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
}
