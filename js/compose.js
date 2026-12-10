// Composition: from the data to a furnished room.
//
// 1. Selection. An object enters the room when it was recorded in at least `threshold` per cent
//    of the cluster's representative rooms in that year (data/objects.json, "presence").
// 2. Variant. Wood, upholstery and style follow the materials the notaries recorded for that
//    object in those rooms, with period defaults where they recorded none.
// 3. Placement. Each object has preferred places (slots); the composer fills them in a fixed
//    order so that the same data always yields the same room.

import { frame, project, k } from './geom.js';
import * as O from './objects.js';
import { archFor, shell, chimney, windowSpans } from './shell.js';

// ---------------------------------------------------------------- materials → drawing classes
const WOODS = [
  [/mahonie|acajou/, 'm-mahog'], [/eik|chene|chêne/, 'm-oak'], [/notelaar|noyer|walnoot/, 'm-walnut'],
  [/kerselaar|kers/, 'm-cherry'], [/palissander|palisander|rozenhout/, 'm-rosewood'], [/ebben|zwart/, 'm-ebony'],
  [/hout, (wit|week|den|grenen)|dennen|grenen|sapin/, 'm-deal'], [/geschilderd|geverfd/, 'm-paint'], [/ijzer|fer/, 'm-iron'],
];

export function woodOf(materials, fallback) {
  const keys = Object.keys(materials || {});
  for (const key of keys) for (const [re, cls] of WOODS) if (re.test(key)) return cls;
  return fallback;
}

function has(materials, re) {
  return Object.keys(materials || {}).some((m) => re.test(m));
}

const defaultWood = (y, c) => (y === 1835 ? (c === 3 ? 'm-mahog' : c === 2 ? 'm-cherry' : 'm-deal') : y === 1880 ? (c === 1 ? 'm-mahog' : 'm-mahog') : 'm-oak');

// ---------------------------------------------------------------- selection
export function selectObjects(data, year, cluster, threshold) {
  const pres = data.presence[year] || {};
  const out = {};
  for (const o of data.objects) {
    const p = pres[o.id]?.[cluster];
    if (p && p.share >= threshold) out[o.id] = p;
  }
  return out;
}

// ---------------------------------------------------------------- the room
export function composeRoom(data, year, cluster, threshold, opts = {}) {
  const Y = Number(year), C = Number(cluster);
  const sel = opts.selection || selectObjects(data, year, cluster, threshold);
  const has_ = (id) => !!sel[id];
  const mats = (id) => sel[id]?.materials || {};
  const a = archFor(Y, C);
  const dw = defaultWood(Y, C);
  const items = [];   // {id, z, svg, label}
  const notDrawn = [];
  const add = (id, z, svg, extra = {}) => { if (svg) items.push({ id, z, svg, ...extra }); };

  // ---------------------------------------------------------- fire and mantel
  const fire = has_('openfire') ? 'open' : has_('stove') ? 'stove' : null;
  const ch = chimney(a, fire);
  const shelfY = ch.shelf.y, shelfZ = ch.shelf.z;
  add('_chimney', 0.3, ch.svg, { fixed: true });
  if (has_('stove')) {
    const style = Y === 1912 && C === 1 ? 'range' : 'column';
    if (fire === 'stove') {
      add('stove', 0.75, O.stove(frame(0, 0.62, 0), { style, pipe: style === 'range' ? 0.6 : 0.62 }));
    } else {
      add('stove', 1.2, O.stove(frame(1.35, 0.95, -0.5), { style }));
    }
  }

  // mantel garniture
  const m = (x, z = 0) => frame(x, shelfZ + z, 0, shelfY);
  const clock = has_('pendule') || has_('garniture');
  if (clock) {
    const style = Y === 1835 ? 'column' : Y === 1880 ? (C === 1 ? 'column' : 'figure') : 'marble';
    const id = has_('pendule') ? 'pendule' : 'garniture';
    add(id, shelfZ + 0.01, O.pendule(m(0), { style, dome: Y < 1912, mat: has(mats('pendule'), /brons|bronze/) ? 'm-bronze' : 'm-gilt' }));
  } else if (has_('crucifix')) {
    // a standing crucifix on the mantel
    add('crucifix', shelfZ + 0.01, O.crucifix('breast', 0, shelfY + 0.33, {}), { standing: true });
  }
  if (has_('candelabra')) {
    for (const sx of [-1, 1]) add('candelabra', shelfZ + 0.01, O.candelabrum(m(sx * 0.36), { mat: has(mats('candelabra'), /brons|bronze/) ? 'm-bronze' : 'm-gilt' }));
  } else if (has_('candlesticks')) {
    for (const sx of [-1, 1]) add('candlesticks', shelfZ + 0.01, O.candlestick(m(sx * 0.33), { mat: has(mats('candlesticks'), /zilver|argent/) ? 'm-silver' : has(mats('candlesticks'), /tin/) ? 'm-pewter' : 'm-brass' }));
  }
  if (has_('garniture') && has_('pendule') && !has_('candelabra')) {
    for (const sx of [-1, 1]) add('garniture', shelfZ + 0.01, O.candelabrum(m(sx * 0.36), { mat: 'm-bronze' }));
  }
  if (has_('vases')) {
    const tall = C > 1 || Y > 1835;
    for (const sx of [-1, 1]) add('vases', shelfZ + 0.01, O.vase(m(sx * 0.62), { tall, mat: has(mats('vases'), /glas|kristal/) ? 'm-glass' : 'm-porcelain', flowers: Y === 1912 && sx > 0 }));
  }
  if (has_('figurines') && !has_('vases')) {
    for (const sx of [-1, 1]) add('figurines', shelfZ + 0.01, O.figurine(m(sx * 0.62), { mat: has(mats('figurines'), /zink|zinc|brons/) ? 'm-bronze' : 'm-plaster' }));
  }

  // over-mantel mirror
  if (has_('mirror')) {
    const big = C > 1 || Y > 1835;
    const w = big ? 1.15 : 0.6, h = big ? (C === 3 ? 1.35 : 1.05) : 0.7;
    const y = shelfY + 0.12 + h / 2 + (big ? 0 : (clock ? 0.2 : 0.62));
    add('mirror', 0.33, O.mirror('breast', 0, y, w, h, { gilt: (big && Y > 1835) || C === 3, crest: big && Y === 1880, wood: woodOf(mats('mirror'), 'm-mahog') }), { onBreast: true });
  }

  // ---------------------------------------------------------- slot allocation
  const slots = {
    leftWall: null, backL: null, backR: null, rightPier: null, underWindow: null, cornerL: null, cornerR: null,
  };
  const spans = windowSpans(a);
  const pierZ = spans.length === 2 ? (spans[0][1] + spans[1][0]) / 2 : 3.15;
  const pierLen = spans.length === 2 ? spans[1][0] - spans[0][1] - 0.1 : 1.3;

  // bed or sofa along the left wall
  if (has_('bed') || has_('bedding')) slots.leftWall = 'bed';
  else if (has_('sofa')) slots.leftWall = 'sofa';

  const big = ['piano', 'buffet', 'secretaire', 'commode', 'cupboard', 'wardrobe_mirror', 'glasscase', 'washstand', 'sofa', 'shelves', 'chest', 'cardtable', 'longcase'];
  const order = big.filter((id) => has_(id) && !(id === 'sofa' && slots.leftWall === 'sofa'));
  const place = (id) => {
    const prefs = {
      piano: ['backR', 'backL'], buffet: ['backL', 'backR'], secretaire: ['backR', 'backL', 'rightPier'],
      commode: ['backL', 'backR', 'rightPier'], cupboard: ['backL', 'rightPier', 'backR'], wardrobe_mirror: ['backL', 'rightPier', 'backR'],
      glasscase: ['rightPier', 'backR', 'backL'], washstand: ['rightPier', 'backR', 'backL'], sofa: ['backR', 'backL'],
      shelves: ['rightPier', 'cornerR', 'backR'], chest: ['underWindow', 'rightPier', 'backL'], cardtable: ['rightPier', 'underWindow', 'backR'],
      longcase: ['cornerL', 'cornerR'],
    }[id];
    for (const s of prefs) {
      if (slots[s]) continue;
      if (s === 'backL' && slots.leftWall === 'bed') continue; // the bed's head stands there
      if ((id === 'cupboard' || id === 'wardrobe_mirror' || id === 'glasscase') && s === 'rightPier' && spans.length === 2 && pierLen < 0.8) continue;
      slots[s] = id;
      return true;
    }
    return false;
  };
  for (const id of order) if (!place(id)) notDrawn.push(id);

  // ---------------------------------------------------------- drawing the slotted pieces
  const pieceTops = []; // surfaces where small objects can stand: {x, y, z, w, rot}
  const wood = (id, fb = dw) => woodOf(mats(id), fb);
  const drawPiece = (id, F, zSort, topInfo) => {
    let svg = '';
    let top = null;
    switch (id) {
      case 'piano': svg = O.piano(F, { square: Y === 1835, wood: wood('piano', 'm-rosewood') }); top = { y: 1.36, w: 1.2 }; break;
      case 'buffet': svg = O.buffet(F, { wood: wood('buffet', Y === 1912 ? 'm-oak' : 'm-mahog'), upper: Y >= 1880 && C > 1, marble: Y === 1880 }); top = Y >= 1880 && C > 1 ? null : { y: 0.985, w: 1.3 }; break;
      case 'secretaire': svg = O.secretaire(F, { wood: wood('secretaire', 'm-mahog'), marble: Y > 1835 }); top = { y: 1.485, w: 0.8 }; break;
      case 'commode': svg = O.commode(F, { wood: wood('commode', dw === 'm-oak' ? 'm-mahog' : dw), marble: has(mats('commode'), /marmer/) || Y === 1880 }); top = { y: 0.895, w: 0.9 }; break;
      case 'cupboard': svg = O.cupboard(F, { wood: wood('cupboard', Y === 1835 ? 'm-oak' : dw), w: 1.1, h: C === 1 ? 1.85 : 2.0 }); break;
      case 'wardrobe_mirror': svg = O.cupboard(F, { wood: wood('wardrobe_mirror', 'm-walnut'), mirror: true, w: 1.1, h: 2.05 }); break;
      case 'glasscase': svg = O.glasscase(F, { wood: wood('glasscase', 'm-walnut') }); break;
      case 'washstand': svg = O.washstand(F, { wood: wood('washstand', 'm-mahog') }); break;
      case 'sofa': svg = O.sofa(F, { wood: wood('sofa', 'm-mahog'), cover: sofaCover(mats('sofa'), Y, C), era: Y }); break;
      case 'shelves': svg = O.shelves(F, { wood: wood('shelves', 'm-walnut') }); break;
      case 'chest': svg = O.chest(F, { wood: wood('chest', 'm-oak') }); top = { y: 0.6, w: 0.8 }; break;
      case 'cardtable': svg = O.cardtable(F, { wood: wood('cardtable', 'm-mahog') }); top = { y: 0.74, w: 0.7 }; break;
      case 'longcase': svg = O.longcase(F, { wood: wood('longcase', 'm-oak') }); break;
    }
    add(id, zSort, svg);
    if (top) pieceTops.push({ ...top, F, id });
  };
  const depth = { piano: 0.62, buffet: 0.55, secretaire: 0.48, commode: 0.5, cupboard: 0.55, wardrobe_mirror: 0.55, glasscase: 0.42, washstand: 0.48, sofa: 0.75, shelves: 0.3, chest: 0.5, cardtable: 0.42, longcase: 0.3 };
  for (const [slot, id] of Object.entries(slots)) {
    if (!id || id === 'bed' || (slot === 'leftWall' && id === 'sofa')) continue;
    const d = depth[id] || 0.5;
    let F, zs;
    if (slot === 'backL') { F = frame(-1.68, d / 2 + 0.03, 0); zs = d; }
    else if (slot === 'backR') { F = frame(1.68, d / 2 + 0.03, 0); zs = d; }
    else if (slot === 'rightPier') { F = frame(2.5 - d / 2 - 0.03, pierZ, -Math.PI / 2); zs = pierZ + 0.4; }
    else if (slot === 'underWindow') { F = frame(2.5 - d / 2 - 0.05, (spans[0][0] + spans[0][1]) / 2, -Math.PI / 2); zs = 1.6; }
    else if (slot === 'cornerL') { F = frame(-2.2, 0.2, 0.35); zs = 0.4; }
    else if (slot === 'cornerR') { F = frame(2.2, 0.2, -0.35); zs = 0.4; }
    if (F) drawPiece(id, F, zs);
  }

  // bed (with alcove curtains) or sofa on the left wall
  if (slots.leftWall === 'bed') {
    const Fb = frame(-1.8, 1.05, 0);
    const iron = Y === 1912 || has(mats('bed'), /ijzer|fer/);
    add('bed', 2.05, O.bed(Fb, { wood: wood('bed', Y === 1835 ? 'm-oak' : 'm-mahog'), iron, bedding: has_('bedding'), cover: Y === 1835 ? 'm-spread' : 'm-spread2', sideOut: 1 }));
    if (has_('bedcurtain')) add('bedcurtain', 2.06, O.bedcurtain(frame(-1.07, 1.05, -Math.PI / 2), { h: a.h - 0.15, mat: 'm-chintz' }));
    if (has_('nightstand')) add('nightstand', 2.3, O.nightstand(frame(-2.25, 2.3, Math.PI / 2), { wood: wood('nightstand', 'm-mahog'), marble: Y > 1835 }));
    if (has_('cradle')) add('cradle', 2.8, O.cradle(frame(-1.5, 2.6, 0.3), {}));
  } else if (slots.leftWall === 'sofa') {
    const Fs = frame(-2.5 + 0.4, 1.3, Math.PI / 2);
    add('sofa', 2.2, O.sofa(Fs, { wood: wood('sofa', 'm-mahog'), cover: sofaCover(mats('sofa'), Y, C), era: Y }));
    if (has_('nightstand')) notDrawn.push('nightstand');
  } else if (has_('nightstand')) {
    add('nightstand', 0.5, O.nightstand(frame(-2.2, 0.25, 0), { wood: wood('nightstand', 'm-mahog') }));
  }

  // ---------------------------------------------------------- the centre: table and chairs
  const tx = slots.leftWall === 'bed' ? 0.25 : 0.1, tz = 2.25;
  const round = !has_('table') && has_('salontable');
  const tableV = round
    ? { round: true, w: 1.05, wood: wood('salontable', 'm-mahog'), top: has(mats('salontable'), /marmer/) || C === 3 ? 'm-marble' : null }
    : { w: 1.3, d: 0.85, wood: wood('table', Y === 1835 && C === 1 ? 'm-deal' : dw), turned: Y > 1835 || C === 3, drawer: C === 1 };
  const hasTable = has_('table') || has_('salontable');
  if (hasTable) {
    const Ft = frame(tx, tz, 0);
    add(round ? 'salontable' : 'table', tz + 0.45, O.table(Ft, tableV));
    const cloth = has_('tablecloth') ? { mat: 'm-tablecarpet', fringe: C > 1 } : has_('oilcloth') ? { oil: true } : null;
    if (cloth) add(has_('tablecloth') ? 'tablecloth' : 'oilcloth', tz + 0.46, O.tablecloth(Ft, cloth, tableV));
    if (has_('table') && has_('salontable')) {
      // a second, round table before the sofa or by the window
      const Fs = slots.leftWall === 'sofa' ? frame(-1.35, 1.3, 0) : frame(1.55, 1.05, 0);
      add('salontable', 1.6, O.table(Fs, { round: true, w: 0.75, wood: wood('salontable', 'm-mahog'), top: C === 3 ? 'm-marble' : null }));
    }
    // things on the table
    const topY = 0.77;
    const onTable = [];
    if (has_('coffee')) onTable.push(['coffee', (F) => O.coffee(F, { tray: has(mats('coffee'), /blik|tole/) || (Y === 1835 && C < 3), trayMat: 'm-tole', pot: has(mats('coffee'), /tin/) ? 'tin' : null, mat: 'm-porcelain' })]);
    if (has_('lamp') && !has_('hanginglamp') && !has_('gaslight') && !has_('chandelier')) onTable.push(['lamp', (F) => O.lamp(F, { style: Y === 1835 ? 'quinquet' : 'petrol' })]);
    if (has_('glassware') && !has_('buffet')) onTable.push(['glassware', (F) => O.glassware(F, { crystal: has(mats('glassware'), /kristal/) })]);
    if (has_('books') && !has_('secretaire') && !has_('shelves')) onTable.push(['books', (F) => O.books(F, {})]);
    if (has_('coffeemill')) onTable.push(['coffeemill', (F) => O.coffeemill(F, {})]);
    if (has_('ironing')) onTable.push(['ironing', (F) => O.iron(F, {})]);
    if (has_('plates') && !has_('buffet')) onTable.push(['plates', (F) => O.plates(F, {})]);
    const spots = [[-0.25, 0.05], [0.28, -0.08], [0.0, -0.22], [0.35, 0.15], [-0.4, -0.18], [0.15, 0.2]];
    onTable.slice(0, spots.length).forEach(([id, fn], i) => {
      const [dx, dz] = round ? [spots[i][0] * 0.7, spots[i][1] * 0.8] : spots[i];
      add(id, tz + 0.47 + i * 0.001, fn(frame(tx + dx, tz + dz, 0, topY)));
    });
  }

  // chairs
  if (has_('chairs')) {
    const n = Math.max(2, Math.min(8, Math.round(sel.chairs.count || 4)));
    const cm = mats('chairs');
    const rush = has(cm, /bies|stro|matten|bies/), cane = has(cm, /riet|canne/), upholstered = has(cm, /velours|fluweel|zijde|stof|leer|damast|trijp/);
    const cw = woodOf(cm, Y === 1835 ? (C === 3 ? 'm-mahog' : 'm-deal') : Y === 1880 ? 'm-mahog' : 'm-oak');
    const style = Y === 1835 ? (C === 3 || cw === 'm-mahog' ? 'empire' : 'rush') : Y === 1880 ? (C === 1 && rush ? 'rush' : 'balloon') : (C === 1 ? 'rush' : 'henri2');
    const seat = rush ? 'm-rush' : cane ? 'm-cane' : upholstered ? (Y === 1912 ? 'm-leather' : 'm-velvet') : style === 'rush' ? 'm-rush' : style === 'henri2' ? 'm-leather' : style === 'balloon' ? 'm-velvet' : 'm-rush';
    const v = { wood: cw, seat, style, era: Y, cover: 'm-leather' };
    const tw = round ? 1.05 : 1.3, td = round ? 1.05 : 0.85;
    const pos = hasTable ? [
      [tx - 0.33, tz - td / 2 - 0.28, 0], [tx + 0.33, tz - td / 2 - 0.28, 0],
      [tx + tw / 2 + 0.32, tz + 0.05, -Math.PI / 2], [tx - tw / 2 - 0.32, tz - 0.05, Math.PI / 2],
      [tx - 0.55, tz + td / 2 + 0.38, Math.PI * 0.82], [tx + 0.5, tz + td / 2 + 0.45, -Math.PI * 0.86],
    ] : [[-0.4, 2.0, 0.2], [0.4, 2.0, -0.2]];
    const extra = [[1.25, 0.32, 0], [-1.25, 0.32, 0], [2.2, 3.7, -Math.PI / 2], [-2.2, 3.3, Math.PI / 2]];
    const all = [...pos, ...extra];
    for (let i = 0; i < n && i < all.length; i++) {
      const [x, z, r] = all[i];
      if (i >= pos.length && ((slots.backR && x > 0 && z < 1) || (slots.backL && x < 0 && z < 1) || (slots.leftWall && x < -2))) continue;
      add('chairs', z + 0.2, O.chair(frame(x, z, r), v), { part: i });
    }
  }

  // armchairs either side of the fire
  if (has_('armchair')) {
    const n = Math.max(1, Math.min(4, Math.round(sel.armchair.count || 2)));
    const v = { wood: wood('armchair', Y === 1912 ? 'm-oak' : 'm-mahog'), cover: armCover(mats('armchair'), Y, C) };
    const pos = [[1.25, 1.05, -0.55], [-1.2, 1.05, 0.55], [1.6, 3.6, -2.4], [-1.5, 3.7, 2.3]];
    for (let i = 0; i < n; i++) {
      const [x, z, r] = pos[i];
      if (x < 0 && slots.leftWall === 'bed' && i === 1) { add('armchair', 3.9, O.armchair(frame(-0.95, 3.65, 2.5), v)); continue; }
      add('armchair', z + 0.3, O.armchair(frame(x, z, r), v));
    }
  }
  if (has_('tabouret')) {
    const stoof = has(mats('tabouret'), /./) ? false : Y === 1835 && C < 3;
    add('tabouret', 1.3, O.tabouret(frame(-0.55, 1.05, 0.2), { kind: Y === 1835 && C < 3 ? 'stoof' : 'tabouret', cover: 'm-velvet' }));
  }
  if (has_('screen')) add('screen', 0.9, O.screen(frame(-0.95, 0.75, 0.5), { wood: wood('screen', 'm-mahog') }));
  if (has_('coalscuttle')) add('coalscuttle', 0.85, O.coalscuttle(frame(0.72, 0.62, -0.3), { mat: Y === 1835 ? 'm-iron' : 'm-brass' }));
  if (has_('priedieu')) add('priedieu', 0.6, O.priedieu(frame(-1.6, 0.4, 0.15), {}));

  // ---------------------------------------------------------- the window side
  const winMid = (spans[0][0] + spans[0][1]) / 2;
  const smallAtWindow = ['sewing', 'spinning', 'worktable'].filter(has_);
  smallAtWindow.forEach((id, i) => {
    const z = winMid + (i - (smallAtWindow.length - 1) / 2) * 0.9;
    const F = frame(2.5 - 0.5, z + (slots.underWindow ? 0.7 : 0), -Math.PI / 2 + 0.25);
    const svg = id === 'sewing' ? O.sewing(F, {}) : id === 'spinning' ? O.spinning(F, {}) : O.worktable(F, { wood: wood('worktable', 'm-mahog') });
    add(id, z + 0.6, svg);
  });
  if (has_('birdcage')) add('birdcage', 1.0, O.birdcage(frame(2.5 - 0.35, winMid, 0, a.h - 1.2), {}));
  if (has_('plants')) add('plants', 1.0, O.plant(frame(2.5 + 0.16, winMid + 0.25, 0, 0.86), {}));
  if (has_('umbrella')) add('umbrella', 3.3, O.umbrella(frame(-2.3, 3.75, 0), {}));
  if (has_('coatrack')) add('coatrack', 3.85, O.coatrack(frame(-2.15, 3.85, 0.4), {}));

  // ---------------------------------------------------------- things on furniture tops
  const topThings = [];
  if (has_('madonna')) topThings.push(['madonna', (F) => O.globe(F, {})]);
  if (has_('figurines') && has_('vases')) topThings.push(['figurines', (F) => O.figurine(F, { mat: 'm-bronze' })]);
  if (has_('glassware') && has_('buffet')) topThings.push(['glassware', (F) => O.glassware(F, { crystal: has(mats('glassware'), /kristal/) })]);
  if (has_('plates') && has_('buffet')) topThings.push(['plates', (F) => O.plates(F, {})]);
  if (has_('books') && (has_('secretaire') || has_('shelves'))) topThings.push(['books', (F) => O.books(F, {})]);
  if (has_('lamp') && (has_('hanginglamp') || has_('gaslight') || has_('chandelier'))) topThings.push(['lamp', (F) => O.lamp(F, { style: Y === 1835 ? 'quinquet' : 'petrol' })]);
  if (has_('photos')) topThings.push(['photos', null]);
  let ti = 0;
  for (const top of pieceTops) {
    const nOn = top.w > 1 ? 2 : 1;
    for (let j = 0; j < nOn && ti < topThings.length; j++, ti++) {
      const [id, fn] = topThings[ti];
      if (!fn) { ti--; topThings.splice(ti + 1, 1); j--; continue; }
      const dx = nOn === 2 ? (j ? 0.32 : -0.32) : 0;
      const [wx, , wz] = top.F.w(dx, 0, 0);
      add(id, wz + 0.4, fn(frame(wx, wz, top.F.rot, top.y)));
    }
  }
  // what did not find a surface stands on the mantel ends or is listed
  for (; ti < topThings.length; ti++) {
    const [id, fn] = topThings[ti];
    if (!fn) continue;
    if (id === 'madonna' && !has_('vases')) add(id, shelfZ + 0.02, fn(frame(0.62, shelfZ, 0, shelfY)));
    else if (id === 'figurines' && !clock) add(id, shelfZ + 0.02, fn(frame(0.0, shelfZ, 0, shelfY)));
    else notDrawn.push(id);
  }

  // ---------------------------------------------------------- the ceiling
  const lights = ['gaslight', 'chandelier', 'hanginglamp'].filter(has_);
  lights.slice(0, 2).forEach((id, i) => {
    const F = i === 0 ? frame(tx, tz, 0) : frame(tx - 1.2, 1.4, 0);
    const v = { y: a.h - (id === 'gaslight' ? 1.15 : 1.05), crystal: has(mats('chandelier'), /kristal|cristal/) || C === 3, mat: has(mats(id), /brons/) ? 'm-bronze' : 'm-gilt' };
    const svg = id === 'gaslight' ? O.gaslight(F, v, a.h) : id === 'chandelier' ? O.chandelier(F, v, a.h) : O.hanginglamp(F, { y: a.h - 1.25 }, a.h);
    add(id, 9 + i, svg);
  });
  lights.slice(2).forEach((id) => notDrawn.push(id));

  // ---------------------------------------------------------- walls: pictures, crucifix, barometer
  const hangs = [];
  const nOf = (id, lo, hi) => (has_(id) ? Math.max(lo, Math.min(hi, Math.round(sel[id].count || lo))) : 0);
  for (let i = 0; i < nOf('paintings', 1, 5); i++) hangs.push('painting');
  for (let i = 0; i < nOf('engravings', 1, 4); i++) hangs.push('engraving');
  for (let i = 0; i < nOf('prints', 1, 5); i++) hangs.push('print');
  if (has_('photos') && !pieceTops.length) for (let i = 0; i < 2; i++) hangs.push('photo');
  const areas = wallAreas(a, slots, spans, has_('mirror'));
  const pics = arrange(hangs, areas);
  for (const p of pics) add(p.kind === 'painting' ? 'paintings' : p.kind === 'engraving' ? 'engravings' : p.kind === 'photo' ? 'photos' : 'prints', p.wall === 'back' ? 0.02 : p.wall === 'left' ? p.u - 0.6 : p.u - 0.6, O.picture(p.wall, p.u, p.y, p.w, p.h, p.kind, p.i));
  if (has_('crucifix') && clock) {
    const [wall, u, y] = slots.backL && slots.backL !== 'bed' ? ['back', -1.68, 2.15] : ['back', -1.15, 1.85];
    add('crucifix', 0.02, O.crucifix(wall, u, Math.min(y, a.h - 0.6), { wood: 'm-walnut' }));
  }
  if (has_('holywater')) add('holywater', 2.4, O.holywater('left', 2.42, 1.35));
  if (has_('barometer')) add('barometer', 2.2, O.barometer('right', spans[spans.length - 1][1] + 0.3, 1.6));

  // ---------------------------------------------------------- floor and window textiles
  const floorItems = [];
  if (has_('carpet')) {
    const full = C === 3;
    const x0 = full ? -2.25 : slots.leftWall === 'bed' ? -0.95 : -1.35, x1 = full ? 2.2 : 1.55;
    const z0 = full ? 0.85 : 1.25, z1 = full ? 4.4 : 3.35;
    floorItems.push({ id: 'carpet', svg: O.carpet(x0, x1, z0, z1, { mat: Y === 1912 ? 'm-carpet2' : 'm-carpet', field: Y === 1912 ? 'm-carpet2-field' : 'm-carpet-field' }) });
  }
  if (has_('rug')) floorItems.push({ id: 'rug', svg: O.carpet(-0.4, 0.4, 0.75, 1.15, { mat: 'm-mat', field: 'm-mat' }) });
  const curt = has_('curtains')
    ? { lace: Y >= 1880, tied: C > 1 || Y === 1912, long: C > 1, pelmet: has_('pelmet') || (C === 3 && Y >= 1880), mat: C === 3 ? 'm-damask' : Y === 1835 ? 'm-curtain-cotton' : 'm-curtain', drapes: !(Y >= 1880 && C === 1 && !has(mats('curtains'), /./)) || true }
    : null;
  const windowItems = curt ? spans.map((sp) => O.curtains(a, sp, curt)).join('') : '';
  const portiereSvg = has_('portiere') ? O.portiere({}) : '';

  return {
    arch: a,
    shell: shell(a, { linoleum: has_('linoleum') }),
    floor: floorItems,
    window: windowItems ? { id: 'curtains', svg: windowItems } : null,
    portiere: portiereSvg ? { id: 'portiere', svg: portiereSvg } : null,
    items: items.sort((p, q) => p.z - q.z),
    selection: sel,
    notDrawn: [...new Set(notDrawn)],
  };
}

function sofaCover(m, Y, C) {
  if (has(m, /leer|cuir/)) return 'm-leather';
  if (has(m, /zijde|soie/)) return 'm-silk';
  if (has(m, /trijp|velours|fluweel|velour/)) return 'm-velvet';
  if (has(m, /paardenhaar|crin|haar/)) return 'm-horsehair';
  return Y === 1835 ? 'm-horsehair' : Y === 1912 && C < 3 ? 'm-moquette' : 'm-velvet';
}
function armCover(m, Y, C) {
  if (has(m, /leer|cuir/)) return 'm-leather';
  if (has(m, /zijde|soie/)) return 'm-silk';
  if (has(m, /velours|fluweel|trijp/)) return 'm-velvet';
  if (has(m, /stof|tissu|étoffe/)) return 'm-moquette';
  return Y === 1835 ? 'm-horsehair' : Y === 1912 ? 'm-leather' : 'm-velvet';
}

// ---------------------------------------------------------------- wall areas for pictures
function wallAreas(a, slots, spans, mirrorOverMantel) {
  const top = a.h - 0.35;
  const A = [];
  const pieceH = { piano: 1.4, buffet: 1.0, secretaire: 1.5, commode: 0.9, cupboard: 2.1, wardrobe_mirror: 2.1, glasscase: 1.85, washstand: 1.15, sofa: 1.05, shelves: 1.35, chest: 0.6, cardtable: 0.8, longcase: 2.3 };
  const backPiece = (s) => (slots[s] ? (slots[s] === 'buffet' && a.year >= 1880 && a.cluster > 1 ? 1.95 : pieceH[slots[s]] || 1) : 0.8);
  // back wall left and right of the chimney breast
  if (slots.leftWall !== 'bed') A.push({ wall: 'back', u0: -2.35, u1: -0.95, y0: backPiece('backL') + 0.25, y1: top, pref: 1 });
  else A.push({ wall: 'back', u0: -2.35, u1: -0.95, y0: 1.45, y1: top, pref: 2 });
  A.push({ wall: 'back', u0: 0.95, u1: 2.35, y0: backPiece('backR') + 0.25, y1: top, pref: 1 });
  // left wall over the bed or sofa
  A.push({ wall: 'left', u0: 0.3, u1: 2.1, y0: slots.leftWall === 'bed' ? 1.45 : slots.leftWall === 'sofa' ? 1.15 : 1.0, y1: top, pref: 0 });
  // right wall pier
  if (spans.length === 2) A.push({ wall: 'right', u0: spans[0][1] + 0.12, u1: spans[1][0] - 0.12, y0: slots.rightPier ? 1.9 : 1.1, y1: top, pref: 3 });
  else A.push({ wall: 'right', u0: spans[0][1] + 0.3, u1: 3.9, y0: slots.rightPier ? (pieceH[slots.rightPier] || 1) + 0.25 : 1.05, y1: top, pref: 3 });
  if (!mirrorOverMantel) A.push({ wall: 'back', u0: -0.6, u1: 0.6, y0: 1.55, y1: top, pref: -1, overMantel: true });
  return A.filter((x) => x.y1 - x.y0 > 0.35 && x.u1 - x.u0 > 0.3);
}

function arrange(hangs, areas) {
  // fill areas in order of preference with a period-style hang: one large piece centred,
  // smaller ones paired either side or stacked
  const out = [];
  const sorted = [...areas].sort((p, q) => p.pref - q.pref);
  const queue = [...hangs];
  const size = { painting: [0.72, 0.56], engraving: [0.55, 0.44], print: [0.36, 0.3], photo: [0.2, 0.26] };
  let i = 0;
  for (const A of sorted) {
    if (!queue.length) break;
    const cap = Math.max(1, Math.min(4, Math.floor((A.u1 - A.u0) / 0.45) * Math.max(1, Math.floor((A.y1 - A.y0) / 0.6))));
    const take = queue.splice(0, Math.min(cap, Math.ceil(hangs.length / Math.min(sorted.length, 3)) || 1));
    const n = take.length;
    const uc = (A.u0 + A.u1) / 2, yc = Math.min((A.y0 + A.y1) / 2, A.y0 + 0.75);
    take.forEach((kind, j) => {
      let [w, h] = size[kind];
      if (kind === 'painting' && j === 0 && (A.u1 - A.u0) > 1.1) { w *= 1.3; h *= 1.3; }
      const fitW = (A.u1 - A.u0) / (n > 2 ? 2 : n) - 0.08;
      if (w > fitW) { h *= fitW / w; w = fitW; }
      let u = uc, y = yc;
      if (n === 2) u = uc + (j ? 1 : -1) * ((A.u1 - A.u0) / 4);
      if (n === 3) { if (j === 0) { y = yc + 0.12; } else { u = uc + (j === 1 ? -1 : 1) * ((A.u1 - A.u0) / 3); y = yc - 0.05; } }
      if (n === 4) { u = uc + (j % 2 ? 1 : -1) * ((A.u1 - A.u0) / 4); y = yc + (j < 2 ? 0.28 : -0.28); h = Math.min(h, 0.48); }
      if (y + h / 2 > A.y1) y = A.y1 - h / 2;
      if (y - h / 2 < A.y0) y = A.y0 + h / 2;
      out.push({ wall: A.wall, u, y, w, h, kind, i: i++ });
    });
  }
  return out;
}
