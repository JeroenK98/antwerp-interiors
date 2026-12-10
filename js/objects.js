// The object library: every drawable thing in the rooms.
//
// Each function draws one object in perspective and returns an SVG string. Objects are
// built in their own frame (see geom.frame): origin on the floor at the object's centre,
// local x to the object's right, local z towards its front. `v` carries the variant that the
// data selects (wood, upholstery, era).

import {
  frame, box, face, project, path, polyD, smoothD, pt, lineF, curveF, shapeF, ellipseF, turned, quad, line, k, PX, VP, EYE, rng,
} from './geom.js';

// ---------------------------------------------------------------- small helpers
const ring = (pts, cls) => path(smoothD(pts, true), cls);

function legs(F, xs, zs, h, r, mat, turnedLeg = false) {
  let s = '';
  for (const x of xs) for (const z of zs) {
    if (turnedLeg) {
      s += turned(F, x, z, [[r * 0.7, 0], [r, 0.05], [r * 0.6, h * 0.3], [r * 1.1, h * 0.55], [r * 0.7, h * 0.8], [r, h]], mat);
    } else {
      s += box(F, x - r, x + r, 0, h, z - r, z + r, mat);
    }
  }
  return s;
}

function shadow(F, x0, x1, z0, z1, soft = 1) {
  const p = [F.P(x0 - 0.1 * soft, 0.001, z0), F.P(x1 - 0.12 * soft, 0.001, z0), F.P(x1 - 0.22 * soft, 0.001, z1 + 0.05), F.P(x0 - 0.22 * soft, 0.001, z1 + 0.05)];
  return path(polyD(p), 'floor-shadow');
}

// ================================================================ SEATING
export function chair(F, v) {
  const seatH = 0.45, w = 0.44, d = 0.42, backH = v.era === 1912 ? 0.95 : 0.9;
  const wood = v.wood || 'm-deal';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  const legR = 0.018;
  // back legs continue as uprights
  const back = [];
  const xs = [-w / 2 + 0.03, w / 2 - 0.03];
  // draw parts back to front relative to the camera: use the frame's z of rear
  s += legs(F, xs, [-d / 2 + 0.03], seatH, legR, wood);
  // uprights
  for (const x of xs) back.push(box(F, x - legR, x + legR, seatH, backH, -d / 2 + 0.01, -d / 2 + 0.05, wood));
  // back rails / splat depending on style
  let splat = '';
  if (v.style === 'balloon') {
    // the balloon back: a rounded wooden hoop with a waisted rail, open in the middle
    const outer = [], inner = [];
    for (let i = 0; i <= 24; i++) {
      const t = Math.PI * (i / 24);
      outer.push(F.P(-Math.cos(t) * (w / 2 - 0.02), seatH + 0.2 + Math.sin(t) * 0.26 + (i === 0 || i === 24 ? -0.2 : 0), -d / 2 + 0.03));
      inner.push(F.P(-Math.cos(t) * (w / 2 - 0.065), seatH + 0.22 + Math.sin(t) * 0.2, -d / 2 + 0.03));
    }
    splat += path(smoothD(outer) + 'L' + inner.slice().reverse().map(pt).join('L') + 'Z', `f ${wood}`);
    splat += box(F, -w / 2 + 0.06, w / 2 - 0.06, seatH + 0.2, seatH + 0.24, -d / 2 + 0.02, -d / 2 + 0.04, wood);
  } else if (v.style === 'rush') {
    for (const y of [seatH + 0.2, seatH + 0.32, seatH + 0.44]) {
      splat += box(F, -w / 2 + 0.03, w / 2 - 0.03, y, y + 0.045, -d / 2 + 0.02, -d / 2 + 0.04, wood);
    }
  } else if (v.style === 'empire') {
    splat += box(F, -w / 2 + 0.01, w / 2 - 0.01, backH - 0.13, backH, -d / 2 + 0.01, -d / 2 + 0.05, wood);
    splat += box(F, -0.04, 0.04, seatH + 0.05, backH - 0.13, -d / 2 + 0.02, -d / 2 + 0.04, wood);
  } else if (v.style === 'henri2') {
    // 1912 oak 'Old Flemish' chair: turned uprights, leather back panel with nails
    splat += box(F, -w / 2 + 0.03, w / 2 - 0.03, seatH + 0.2, backH - 0.06, -d / 2 + 0.025, -d / 2 + 0.035, v.cover || 'm-leather');
    splat += box(F, -w / 2 + 0.01, w / 2 - 0.01, backH - 0.07, backH, -d / 2 + 0.01, -d / 2 + 0.05, wood);
  } else {
    splat += box(F, -w / 2 + 0.03, w / 2 - 0.03, backH - 0.15, backH - 0.04, -d / 2 + 0.02, -d / 2 + 0.04, wood);
    splat += box(F, -w / 2 + 0.03, w / 2 - 0.03, seatH + 0.18, seatH + 0.22, -d / 2 + 0.02, -d / 2 + 0.04, wood);
  }
  // order: if we see the chair from the back, the back goes in front
  const [, , wzBack] = F.w(0, 0, -d / 2);
  const [, , wzFront] = F.w(0, 0, d / 2);
  const seat = box(F, -w / 2, w / 2, seatH - 0.05, seatH, -d / 2, d / 2, v.seat || wood);
  let seatDetail = '';
  if (v.seat === 'm-rush') {
    for (let i = 1; i < 6; i++) seatDetail += lineF(F, [[-w / 2 + i * w / 6, seatH + 0.001, -d / 2 + 0.02], [0, seatH + 0.001, 0], [-w / 2 + i * w / 6, seatH + 0.001, d / 2 - 0.02]], 'ln3');
  } else if (v.seat === 'm-cane') {
    seatDetail += path(polyD([F.P(-w / 2 + 0.04, seatH + 0.001, -d / 2 + 0.04), F.P(w / 2 - 0.04, seatH + 0.001, -d / 2 + 0.04), F.P(w / 2 - 0.04, seatH + 0.001, d / 2 - 0.04), F.P(-w / 2 + 0.04, seatH + 0.001, d / 2 - 0.04)]), 'cane');
  }
  const frontLegs = legs(F, xs, [d / 2 - 0.03], seatH - 0.05, legR, wood, v.style === 'balloon' || v.style === 'henri2');
  if (wzBack > wzFront) {
    // chair faces away from us
    s += frontLegs + seat + seatDetail + back.join('') + splat;
  } else {
    s += back.join('') + splat + frontLegs + seat + seatDetail;
  }
  return s;
}

export function armchair(F, v) {
  const seatH = 0.42, w = 0.68, d = 0.62, backH = 1.0;
  const wood = v.wood || 'm-mahog', cov = v.cover || 'm-velvet';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 1.3);
  s += legs(F, [-w / 2 + 0.05, w / 2 - 0.05], [-d / 2 + 0.05, d / 2 - 0.05], 0.14, 0.025, wood, true);
  // back: a padded, slightly rounded shield
  const bk = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = -w / 2 + 0.04 + t * (w - 0.08);
    bk.push([x, backH - 0.06 + Math.sin(t * Math.PI) * 0.07, -d / 2 + 0.06]);
  }
  const backFace = [[-w / 2 + 0.04, seatH, -d / 2 + 0.1], ...bk, [w / 2 - 0.04, seatH, -d / 2 + 0.1]];
  const seat = box(F, -w / 2 + 0.03, w / 2 - 0.03, 0.14, seatH, -d / 2 + 0.05, d / 2, cov);
  const back = shapeF(F, backFace, cov, true) + box(F, -w / 2 + 0.02, w / 2 - 0.02, seatH - 0.02, seatH + 0.42, -d / 2 + 0.02, -d / 2 + 0.1, cov);
  const arms = box(F, -w / 2, -w / 2 + 0.09, seatH, seatH + 0.24, -d / 2 + 0.06, d / 2, cov) + box(F, w / 2 - 0.09, w / 2, seatH, seatH + 0.24, -d / 2 + 0.06, d / 2, cov)
    + box(F, -w / 2 - 0.01, -w / 2 + 0.1, seatH + 0.24, seatH + 0.27, -d / 2 + 0.06, d / 2 + 0.01, wood) + box(F, w / 2 - 0.1, w / 2 + 0.01, seatH + 0.24, seatH + 0.27, -d / 2 + 0.06, d / 2 + 0.01, wood);
  // buttons on the back
  let tufts = '';
  for (const [x, y] of [[-0.15, 0.68], [0, 0.72], [0.15, 0.68], [-0.08, 0.84], [0.08, 0.84]]) {
    const p = F.P(x, y, -d / 2 + 0.105);
    tufts += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.6" class="tuft"/>`;
  }
  const [, , wb] = F.w(0, 0, -d / 2), [, , wf] = F.w(0, 0, d / 2);
  s += wb > wf ? seat + arms + back : back + tufts + seat + arms;
  return s;
}

export function sofa(F, v) {
  const w = 1.85, d = 0.75, seatH = 0.44;
  const wood = v.wood || 'm-mahog', cov = v.cover || 'm-velvet';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 1.4);
  s += legs(F, [-w / 2 + 0.06, w / 2 - 0.06], [-d / 2 + 0.06, d / 2 - 0.06], 0.13, 0.028, wood, true);
  // back with a carved crest
  const bk = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = -w / 2 + 0.06 + t * (w - 0.12);
    const crest = v.era === 1835 ? 0.04 * Math.sin(t * Math.PI) : 0.12 * Math.pow(Math.sin(t * Math.PI), 2.4) + 0.03 * Math.sin(t * Math.PI * 3) ** 2;
    bk.push([x, 0.92 + crest, -d / 2 + 0.05]);
  }
  s += shapeF(F, [[-w / 2 + 0.06, seatH, -d / 2 + 0.05], ...bk, [w / 2 - 0.06, seatH, -d / 2 + 0.05]], cov, true);
  s += curveF(F, bk.map(([x, y, z]) => [x, y + 0.015, z]), 'ln-thick wood-edge');
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 0.25 + i * (w - 0.5) / 6;
    const p = F.P(x, 0.72 + (i % 2) * 0.08, -d / 2 + 0.051);
    s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.6" class="tuft"/>`;
  }
  s += box(F, -w / 2 + 0.05, w / 2 - 0.05, 0.13, seatH, -d / 2 + 0.05, d / 2, cov);
  // scrolled arms
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -w / 2 : w / 2 - 0.12, x1 = x0 + 0.12;
    s += box(F, x0, x1, seatH, seatH + 0.2, -d / 2 + 0.05, d / 2 - 0.02, cov);
    const xs = (x0 + x1) / 2;
    s += curveF(F, [[xs, seatH + 0.2, d / 2 - 0.02], [xs, seatH + 0.26, d / 2 + 0.03], [xs, seatH + 0.16, d / 2 + 0.06], [xs, seatH + 0.08, d / 2 + 0.02]], 'ln-thick wood-edge');
  }
  // seat cushion line
  s += lineF(F, [[-w / 2 + 0.12, seatH + 0.001, d / 2 - 0.02], [w / 2 - 0.12, seatH + 0.001, d / 2 - 0.02]], 'ln2');
  return s;
}

export function tabouret(F, v) {
  if (v.kind === 'stoof') {
    // a foot-warmer: a small pierced wooden box
    let s = shadow(F, -0.13, 0.13, -0.11, 0.11, 0.4);
    s += box(F, -0.13, 0.13, 0, 0.17, -0.11, 0.11, 'm-oak');
    for (const x of [-0.07, 0, 0.07]) {
      const p = F.P(x, 0.17, 0.0);
      s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" class="f m-soot"/>`;
    }
    return s;
  }
  let s = shadow(F, -0.22, 0.22, -0.18, 0.18, 0.6);
  s += legs(F, [-0.18, 0.18], [-0.14, 0.14], 0.36, 0.015, v.wood || 'm-mahog', true);
  s += box(F, -0.22, 0.22, 0.36, 0.45, -0.18, 0.18, v.cover || 'm-velvet');
  return s;
}

// ================================================================ TABLES
export function table(F, v) {
  const w = v.w || 1.25, d = v.d || 0.85, h = 0.76;
  const wood = v.wood || 'm-deal';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 1.5);
  if (v.round) {
    // a round pedestal table with a marble or wooden top
    s += ring(ellipseF(F, 0, 0.001, 0.12, 0.5, 0.42), 'floor-shadow');
    // tripod base
    for (const a of [0.3, Math.PI - 0.3, -Math.PI / 2]) {
      s += lineF(F, [[0, 0.18, 0], [Math.cos(a) * 0.38, 0.03, Math.sin(a) * 0.38]], 'ln-leg');
    }
    s += turned(F, 0, 0, [[0.07, 0.1], [0.05, 0.25], [0.09, 0.4], [0.045, 0.6], [0.06, h - 0.03]], wood);
    const top = ellipseF(F, 0, h, 0, w / 2, w / 2);
    const under = ellipseF(F, 0, h - 0.04, 0, w / 2, w / 2);
    s += ring(under, `f ${wood}`) + ring(top, `f ${v.top || wood}`);
    return s;
  }
  const r = 0.03;
  s += legs(F, [-w / 2 + 0.06, w / 2 - 0.06], [-d / 2 + 0.06, d / 2 - 0.06], h - 0.04, r, wood, v.turned);
  s += box(F, -w / 2 + 0.05, w / 2 - 0.05, h - 0.13, h - 0.03, -d / 2 + 0.05, d / 2 - 0.05, wood);
  s += box(F, -w / 2, w / 2, h - 0.04, h, -d / 2, d / 2, v.top || wood);
  if (v.drawer) {
    const yc = h - 0.08;
    s += lineF(F, [[-0.25, yc - 0.03, d / 2 - 0.049], [0.25, yc - 0.03, d / 2 - 0.049], [0.25, yc + 0.03, d / 2 - 0.049], [-0.25, yc + 0.03, d / 2 - 0.049]], 'ln2', true);
  }
  return s;
}

// a cloth over the table: a draped skirt and a top
export function tablecloth(F, v, t) {
  const w = (t.w || 1.25) + 0.04, d = (t.d || 0.85) + 0.04, h = 0.765;
  const drop = v.oil ? 0.12 : 0.42;
  const mat = v.oil ? 'm-oilcloth' : v.mat || 'm-tablecarpet';
  let s = '';
  if (t.round) {
    const r = (t.w || 1.0) / 2 + 0.03;
    const topR = ellipseF(F, 0, h, 0, r, r, 48);
    // skirt: front half of the circle dropped
    const sk = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (i / 24);
      sk.push(F.P(Math.cos(a) * r, h, Math.sin(a) * r));
    }
    for (let i = 24; i >= 0; i--) {
      const a = Math.PI * (i / 24);
      sk.push(F.P(Math.cos(a) * (r + 0.04), h - drop + 0.03 * Math.sin(i * 1.7), Math.sin(a) * (r + 0.04)));
    }
    s += path(smoothD(sk, true), `f ${mat}`) + path(smoothD(sk, true), 'hatch sh1');
    s += ring(topR, `f ${mat}`);
    return s;
  }
  // front skirt with folds
  const front = [];
  const n = 10;
  for (let i = 0; i <= n; i++) front.push([-w / 2 + (w * i) / n, h - drop - 0.025 * Math.sin(i * 1.9), d / 2 + 0.01 * Math.sin(i * 2.3)]);
  const fs = [[-w / 2, h, d / 2], [w / 2, h, d / 2], ...front.reverse()];
  s += path(smoothD(fs.map((p) => F.P(...p)), true), `f ${mat}`);
  for (let i = 1; i < n; i += 2) s += lineF(F, [[-w / 2 + (w * i) / n, h - 0.02, d / 2 + 0.002], [-w / 2 + (w * i) / n, h - drop + 0.02, d / 2 + 0.01]], 'ln3');
  // side skirts
  for (const sx of [-1, 1]) {
    const x = (sx * w) / 2;
    const side = [[x, h, -d / 2], [x, h, d / 2], [x, h - drop, d / 2], [x, h - drop + 0.02, 0], [x, h - drop, -d / 2]];
    s += face(side, mat, {});
  }
  if (v.fringe) {
    for (let i = 0; i <= 30; i++) {
      const x = -w / 2 + (w * i) / 30;
      s += lineF(F, [[x, h - drop + 0.01, d / 2 + 0.01], [x, h - drop - 0.04, d / 2 + 0.01]], 'ln3');
    }
  }
  s += path(polyD([F.P(-w / 2, h + 0.002, -d / 2), F.P(w / 2, h + 0.002, -d / 2), F.P(w / 2, h + 0.002, d / 2), F.P(-w / 2, h + 0.002, d / 2)]), `f ${mat}`);
  if (v.oil) {
    // a printed oilcloth: a check
    for (let i = 1; i < 6; i++) s += lineF(F, [[-w / 2 + (w * i) / 6, h + 0.003, -d / 2], [-w / 2 + (w * i) / 6, h + 0.003, d / 2]], 'ln3');
    for (let i = 1; i < 4; i++) s += lineF(F, [[-w / 2, h + 0.003, -d / 2 + (d * i) / 4], [w / 2, h + 0.003, -d / 2 + (d * i) / 4]], 'ln3');
  }
  return s;
}

export function cardtable(F, v) {
  const w = 0.85, d = 0.42, h = 0.74, wood = v.wood || 'm-mahog';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += legs(F, [-w / 2 + 0.05, w / 2 - 0.05], [-d / 2 + 0.05, d / 2 - 0.05], h - 0.04, 0.018, wood, true);
  s += box(F, -w / 2, w / 2, h - 0.12, h, -d / 2, d / 2, wood);
  s += lineF(F, [[-w / 2 + 0.03, h - 0.06, d / 2 + 0.001], [w / 2 - 0.03, h - 0.06, d / 2 + 0.001]], 'ln3');
  return s;
}

export function worktable(F, v) {
  const w = 0.55, d = 0.4, h = 0.72, wood = v.wood || 'm-mahog';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 0.6);
  s += legs(F, [-w / 2 + 0.04, w / 2 - 0.04], [-d / 2 + 0.04, d / 2 - 0.04], h - 0.2, 0.014, wood, true);
  s += box(F, -w / 2, w / 2, h - 0.2, h, -d / 2, d / 2, wood);
  s += lineF(F, [[-0.08, h - 0.1, d / 2 + 0.001], [0.08, h - 0.1, d / 2 + 0.001]], 'ln-thick');
  return s;
}

// ================================================================ CASE FURNITURE
function carcass(F, w, h, d, wood, top) {
  return box(F, -w / 2, w / 2, 0.08, h, -d / 2, d / 2, wood) + box(F, -w / 2 - 0.02, w / 2 + 0.02, h, h + 0.035, -d / 2, d / 2 + 0.02, top || wood)
    + box(F, -w / 2 + 0.02, w / 2 - 0.02, 0, 0.08, -d / 2 + 0.02, d / 2 - 0.01, wood);
}

function knob(F, x, y, z) {
  const p = F.P(x, y, z);
  return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2" class="f m-brass"/>`;
}

export function commode(F, v) {
  const w = 1.05, h = 0.86, d = 0.5, wood = v.wood || 'm-mahog';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += carcass(F, w, h, d, wood, v.marble ? 'm-marble' : wood);
  const n = v.drawers || 3;
  for (let i = 0; i < n; i++) {
    const y0 = 0.12 + i * ((h - 0.16) / n), y1 = y0 + (h - 0.16) / n - 0.025;
    s += lineF(F, [[-w / 2 + 0.04, y0, d / 2 + 0.001], [w / 2 - 0.04, y0, d / 2 + 0.001], [w / 2 - 0.04, y1, d / 2 + 0.001], [-w / 2 + 0.04, y1, d / 2 + 0.001]], 'ln2', true);
    s += knob(F, -w / 4, (y0 + y1) / 2, d / 2 + 0.002) + knob(F, w / 4, (y0 + y1) / 2, d / 2 + 0.002);
  }
  return s;
}

export function cupboard(F, v) {
  const w = v.w || 1.15, h = v.h || 1.95, d = 0.55, wood = v.wood || 'm-oak';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 1.2);
  s += carcass(F, w, h, d, wood);
  // cornice
  s += box(F, -w / 2 - 0.05, w / 2 + 0.05, h + 0.03, h + 0.1, -d / 2, d / 2 + 0.05, wood);
  const z = d / 2 + 0.001;
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -w / 2 + 0.05 : 0.015, x1 = sx < 0 ? -0.015 : w / 2 - 0.05;
    s += lineF(F, [[x0, 0.12, z], [x1, 0.12, z], [x1, h - 0.06, z], [x0, h - 0.06, z]], 'ln2', true);
    if (v.mirror && sx > 0) continue;
    s += lineF(F, [[x0 + 0.06, 0.2, z], [x1 - 0.06, 0.2, z], [x1 - 0.06, h * 0.45, z], [x0 + 0.06, h * 0.45, z]], 'ln3', true);
    s += lineF(F, [[x0 + 0.06, h * 0.5, z], [x1 - 0.06, h * 0.5, z], [x1 - 0.06, h - 0.14, z], [x0 + 0.06, h - 0.14, z]], 'ln3', true);
  }
  if (v.mirror) {
    s += path(polyD([F.P(0.08, 0.2, z), F.P(w / 2 - 0.12, 0.2, z), F.P(w / 2 - 0.12, h - 0.14, z), F.P(0.08, h - 0.14, z)]), 'f m-mirror');
    s += lineF(F, [[0.15, h * 0.7, z + 0.001], [0.35, h * 0.85, z + 0.001]], 'glint');
  }
  s += knob(F, -0.05, h * 0.5, z) + knob(F, 0.05, h * 0.5, z);
  return s;
}

export function glasscase(F, v) {
  const w = 0.8, h = 1.8, d = 0.42, wood = v.wood || 'm-walnut';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += carcass(F, w, h, d, wood);
  const z = d / 2 + 0.001;
  s += path(polyD([F.P(-w / 2 + 0.06, 0.7, z), F.P(w / 2 - 0.06, 0.7, z), F.P(w / 2 - 0.06, h - 0.08, z), F.P(-w / 2 + 0.06, h - 0.08, z)]), 'f m-vitrine');
  for (const y of [1.05, 1.4]) s += lineF(F, [[-w / 2 + 0.06, y, z], [w / 2 - 0.06, y, z]], 'ln2');
  for (const [x, y] of [[-0.15, 0.78], [0.05, 0.78], [0.18, 1.12], [-0.1, 1.12], [0.0, 1.47]]) {
    s += turned(F, x, 0.05, [[0.03, 0], [0.045, 0.06], [0.02, 0.13], [0.035, 0.16]], 'm-porcelain', y, { noShade: true });
  }
  return s;
}

export function buffet(F, v) {
  const w = 1.5, h = 0.95, d = 0.55, wood = v.wood || 'm-oak';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 1.2);
  s += carcass(F, w, h, d, wood, v.marble ? 'm-marble' : wood);
  const z = d / 2 + 0.001;
  // two drawers over three doors
  for (const [x0, x1] of [[-w / 2 + 0.05, -0.02], [0.02, w / 2 - 0.05]]) {
    s += lineF(F, [[x0, h - 0.17, z], [x1, h - 0.17, z], [x1, h - 0.04, z], [x0, h - 0.04, z]], 'ln2', true);
    s += knob(F, (x0 + x1) / 2, h - 0.105, z + 0.001);
  }
  const dw = (w - 0.1) / 3;
  for (let i = 0; i < 3; i++) {
    const x0 = -w / 2 + 0.05 + i * dw + 0.01, x1 = x0 + dw - 0.02;
    s += lineF(F, [[x0, 0.12, z], [x1, 0.12, z], [x1, h - 0.21, z], [x0, h - 0.21, z]], 'ln2', true);
    s += lineF(F, [[x0 + 0.05, 0.18, z], [x1 - 0.05, 0.18, z], [x1 - 0.05, h - 0.27, z], [x0 + 0.05, h - 0.27, z]], 'ln3', true);
  }
  if (v.upper) {
    // an étagère-buffet: an open upper stage with shelves and a cresting
    const top = h + 0.035;
    s += box(F, -w / 2 + 0.02, -w / 2 + 0.06, top, top + 0.85, -d / 2 + 0.02, -d / 2 + 0.25, wood);
    s += box(F, w / 2 - 0.06, w / 2 - 0.02, top, top + 0.85, -d / 2 + 0.02, -d / 2 + 0.25, wood);
    s += box(F, -w / 2 + 0.02, w / 2 - 0.02, top + 0.42, top + 0.45, -d / 2 + 0.02, -d / 2 + 0.25, wood);
    s += box(F, -w / 2, w / 2, top + 0.85, top + 0.9, -d / 2 + 0.01, -d / 2 + 0.27, wood);
    const cr = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20; cr.push([-w / 2 + t * w, top + 0.9 + 0.16 * Math.sin(t * Math.PI) ** 3, -d / 2 + 0.14]); }
    s += shapeF(F, [[-w / 2, top + 0.9, -d / 2 + 0.14], ...cr, [w / 2, top + 0.9, -d / 2 + 0.14]], wood, true);
    s += plateRow(F, -w / 2 + 0.2, w / 2 - 0.2, top + 0.47, -d / 2 + 0.06, 4);
  }
  return s;
}

function plateRow(F, x0, x1, y, z, n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    const c = F.P(x, y + 0.12, z);
    const r = 0.11 * PX * k(F.w(x, y, z)[2]);
    s += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${r.toFixed(1)}" ry="${r.toFixed(1)}" class="f m-porcelain"/>`;
    s += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(r * 0.62).toFixed(1)}" ry="${(r * 0.62).toFixed(1)}" class="ln3"/>`;
  }
  return s;
}

export function secretaire(F, v) {
  const w = 0.95, h = 1.45, d = 0.48, wood = v.wood || 'm-mahog';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += carcass(F, w, h, d, wood, v.marble ? 'm-marble' : wood);
  const z = d / 2 + 0.001;
  // fall front over drawers
  s += lineF(F, [[-w / 2 + 0.05, h - 0.62, z], [w / 2 - 0.05, h - 0.62, z], [w / 2 - 0.05, h - 0.12, z], [-w / 2 + 0.05, h - 0.12, z]], 'ln2', true);
  s += lineF(F, [[-w / 2 + 0.11, h - 0.56, z], [w / 2 - 0.11, h - 0.56, z], [w / 2 - 0.11, h - 0.18, z], [-w / 2 + 0.11, h - 0.18, z]], 'ln3', true);
  s += knob(F, 0, h - 0.37, z + 0.001);
  for (let i = 0; i < 3; i++) {
    const y0 = 0.12 + i * 0.25;
    s += lineF(F, [[-w / 2 + 0.05, y0, z], [w / 2 - 0.05, y0, z], [w / 2 - 0.05, y0 + 0.22, z], [-w / 2 + 0.05, y0 + 0.22, z]], 'ln2', true);
    s += knob(F, -0.2, y0 + 0.11, z + 0.001) + knob(F, 0.2, y0 + 0.11, z + 0.001);
  }
  return s;
}

export function desk(F, v) {
  // a slant-front writing desk (lessenaar) on a stand
  const w = 0.9, d = 0.55, wood = v.wood || 'm-oak';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += legs(F, [-w / 2 + 0.05, w / 2 - 0.05], [-d / 2 + 0.05, d / 2 - 0.05], 0.75, 0.025, wood);
  s += box(F, -w / 2, w / 2, 0.75, 0.88, -d / 2, d / 2, wood);
  s += face([F.w(-w / 2, 0.88, d / 2), F.w(w / 2, 0.88, d / 2), F.w(w / 2, 1.08, -d / 2 + 0.05), F.w(-w / 2, 1.08, -d / 2 + 0.05)], wood, {});
  return s;
}

export function shelves(F, v) {
  const w = 0.62, d = 0.3, wood = v.wood || 'm-walnut';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 0.5);
  for (const sx of [-1, 1]) s += turned(F, (sx * (w - 0.04)) / 2, 0, [[0.015, 0], [0.02, 0.4], [0.012, 0.8], [0.02, 1.25], [0.012, 1.3]], wood, 0, { noShade: true });
  for (const y of [0.1, 0.5, 0.9, 1.25]) s += box(F, -w / 2, w / 2, y, y + 0.025, -d / 2, d / 2, wood);
  // a few things on the shelves
  s += turned(F, -0.12, 0, [[0.04, 0], [0.06, 0.08], [0.03, 0.18], [0.045, 0.22]], 'm-porcelain', 0.925, { noShade: true });
  s += turned(F, 0.14, 0, [[0.035, 0], [0.035, 0.1], [0.02, 0.12]], 'm-glass', 0.525, { noShade: true });
  return s;
}

export function chest(F, v) {
  const w = 0.95, h = 0.55, d = 0.5, wood = v.wood || 'm-oak';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += box(F, -w / 2, w / 2, 0.04, h, -d / 2, d / 2, wood);
  s += box(F, -w / 2 - 0.015, w / 2 + 0.015, h, h + 0.05, -d / 2 - 0.01, d / 2 + 0.015, wood);
  for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) s += lineF(F, [[x, 0.05, d / 2 + 0.001], [x, h + 0.05, d / 2 + 0.016]], 'ln-thick');
  s += path(polyD([F.P(-0.04, h - 0.12, d / 2 + 0.002), F.P(0.04, h - 0.12, d / 2 + 0.002), F.P(0.04, h - 0.02, d / 2 + 0.002), F.P(-0.04, h - 0.02, d / 2 + 0.002)]), 'f m-iron');
  return s;
}

// ================================================================ SLEEPING AND WASHING
export function bed(F, v) {
  // a bedstead with its head against the wall; local z runs from head (-) to foot (+)
  const w = v.w || 1.35, L = 1.95, wood = v.wood || 'm-oak';
  const iron = v.iron;
  let s = shadow(F, -w / 2, w / 2, -L / 2, L / 2, 1.5);
  const frameMat = iron ? 'm-iron' : wood;
  const headH = iron ? 1.25 : 1.15, footH = iron ? 1.0 : 0.75;
  // head
  if (iron) {
    s += lineF(F, [[-w / 2, 0, -L / 2], [-w / 2, headH, -L / 2], [w / 2, headH, -L / 2], [w / 2, 0, -L / 2]], 'ln-iron');
    for (let i = 1; i < 8; i++) s += lineF(F, [[-w / 2 + (w * i) / 8, 0.45, -L / 2], [-w / 2 + (w * i) / 8, headH, -L / 2]], 'ln-iron-thin');
  } else {
    s += box(F, -w / 2, w / 2, 0, headH, -L / 2, -L / 2 + 0.06, frameMat);
  }
  // bedding: mattress, bolster, cover
  const bedding = v.bedding !== false;
  s += box(F, -w / 2 + 0.02, w / 2 - 0.02, 0.18, 0.42, -L / 2 + 0.06, L / 2 - 0.06, wood);
  if (bedding) {
    s += box(F, -w / 2 + 0.03, w / 2 - 0.03, 0.42, 0.62, -L / 2 + 0.07, L / 2 - 0.07, 'm-linen');
    // bolster and pillow at the head
    const bol = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; bol.push([-w / 2 + 0.06 + t * (w - 0.12), 0.74 + 0.03 * Math.sin(t * Math.PI * 2), -L / 2 + 0.22]); }
    s += shapeF(F, [[-w / 2 + 0.06, 0.62, -L / 2 + 0.3], ...bol, [w / 2 - 0.06, 0.62, -L / 2 + 0.3]], 'm-linen', true, 'sh1');
    // counterpane with a fold
    s += face([F.w(-w / 2 + 0.03, 0.625, -L / 2 + 0.45), F.w(w / 2 - 0.03, 0.625, -L / 2 + 0.45), F.w(w / 2 - 0.03, 0.625, L / 2 - 0.07), F.w(-w / 2 + 0.03, 0.625, L / 2 - 0.07)], v.cover || 'm-spread', { noShade: true });
    s += lineF(F, [[-w / 2 + 0.03, 0.626, -L / 2 + 0.45], [w / 2 - 0.03, 0.626, -L / 2 + 0.45]], 'ln');
    // the cover hanging over the side
    const side = v.sideOut;
    if (side) {
      const x = side * (w / 2 - 0.03);
      s += face([F.w(x, 0.625, -L / 2 + 0.45), F.w(x, 0.625, L / 2 - 0.07), F.w(x + side * 0.03, 0.3, L / 2 - 0.05), F.w(x + side * 0.03, 0.3, -L / 2 + 0.45)], v.cover || 'm-spread', { both: true });
    }
  }
  // foot
  if (iron) {
    s += lineF(F, [[-w / 2, 0, L / 2], [-w / 2, footH, L / 2], [w / 2, footH, L / 2], [w / 2, 0, L / 2]], 'ln-iron');
    for (let i = 1; i < 8; i++) s += lineF(F, [[-w / 2 + (w * i) / 8, 0.45, L / 2], [-w / 2 + (w * i) / 8, footH, L / 2]], 'ln-iron-thin');
    s += lineF(F, [[-w / 2, 0.45, L / 2], [w / 2, 0.45, L / 2]], 'ln-iron');
  } else {
    s += box(F, -w / 2, w / 2, 0, footH, L / 2 - 0.06, L / 2, frameMat);
    s += lineF(F, [[-w / 2 + 0.08, 0.2, L / 2 + 0.001], [w / 2 - 0.08, 0.2, L / 2 + 0.001], [w / 2 - 0.08, footH - 0.1, L / 2 + 0.001], [-w / 2 + 0.08, footH - 0.1, L / 2 + 0.001]], 'ln3', true);
  }
  return s;
}

// alcove or bed curtains, hung from a rod against the wall
export function bedcurtain(F, v) {
  const L = 2.15, h = v.h || 2.5;
  let s = '';
  // a valance across the top and two drapes; drawn in the wall-parallel plane in front of the bed
  const zFront = 0.75;
  s += box(F, -L / 2, L / 2, h - 0.25, h, zFront - 0.02, zFront + 0.02, v.mat || 'm-chintz');
  for (const side of [-1, 1]) {
    const pts = [];
    const x0 = side * (L / 2), x1 = side * (L / 2 - 0.42);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push([x0 + (x1 - x0) * (0.25 + 0.75 * Math.sin(t * Math.PI / 2)) * (t < 0.9 ? 1 : 1), h - 0.25 - t * (h - 0.3), zFront]);
    }
    const outline = [[x0, h - 0.25, zFront], ...pts.map(([x, y, z]) => [x + side * 0.02 * Math.sin(y * 9), y, z]), [x0, 0.05, zFront]];
    s += shapeF(F, outline, v.mat || 'm-chintz', true, 'sh1');
    for (let j = 1; j < 4; j++) {
      const xf = x0 + (x1 - x0) * (j / 4) * 0.8;
      s += curveF(F, [[xf, h - 0.27, zFront + 0.001], [xf + side * 0.04, h * 0.5, zFront + 0.001], [xf - side * 0.02, 0.2, zFront + 0.001]], 'ln3');
    }
  }
  return s;
}

export function cradle(F, v) {
  let s = shadow(F, -0.45, 0.45, -0.25, 0.25, 0.6);
  const w = 0.9, d = 0.45, wood = v.wood || 'm-oak';
  s += box(F, -w / 2, w / 2, 0.12, 0.55, -d / 2, d / 2, wood, {});
  for (const sx of [-1, 1]) s += curveF(F, [[sx * 0.55, 0.0, 0], [sx * 0.45, 0.06, 0.2], [sx * 0.35, 0.12, 0.25]], 'ln-thick');
  s += box(F, -w / 2 + 0.03, w / 2 - 0.03, 0.55, 0.6, -d / 2 + 0.03, d / 2 - 0.03, 'm-linen');
  return s;
}

export function washstand(F, v) {
  const w = 0.9, h = 0.82, d = 0.48, wood = v.wood || 'm-mahog';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2);
  s += carcass(F, w, h, d, wood, 'm-marble');
  // splashback
  s += box(F, -w / 2, w / 2, h + 0.035, h + 0.3, -d / 2, -d / 2 + 0.03, 'm-marble');
  const z = d / 2 + 0.001;
  s += lineF(F, [[-w / 2 + 0.05, 0.12, z], [-0.02, 0.12, z], [-0.02, h - 0.2, z], [-w / 2 + 0.05, h - 0.2, z]], 'ln2', true);
  s += lineF(F, [[0.02, 0.12, z], [w / 2 - 0.05, 0.12, z], [w / 2 - 0.05, h - 0.2, z], [0.02, h - 0.2, z]], 'ln2', true);
  s += lineF(F, [[-w / 2 + 0.05, h - 0.16, z], [w / 2 - 0.05, h - 0.16, z], [w / 2 - 0.05, h - 0.04, z], [-w / 2 + 0.05, h - 0.04, z]], 'ln2', true);
  // basin and ewer
  const top = h + 0.035;
  s += ring(ellipseF(F, -0.08, top + 0.09, 0.02, 0.2, 0.15), 'f m-porcelain');
  s += ring(ellipseF(F, -0.08, top + 0.09, 0.02, 0.15, 0.11), 'ln3');
  s += turned(F, -0.08, 0.02, [[0.07, 0], [0.11, 0.07], [0.06, 0.2], [0.05, 0.26], [0.075, 0.3]], 'm-porcelain', top + 0.05);
  s += turned(F, 0.25, 0.0, [[0.035, 0], [0.04, 0.12], [0.02, 0.16]], 'm-porcelain', top);
  return s;
}

export function nightstand(F, v) {
  const w = 0.42, h = 0.78, d = 0.36, wood = v.wood || 'm-mahog';
  let s = shadow(F, -w / 2, w / 2, -d / 2, d / 2, 0.5);
  s += carcass(F, w, h, d, wood, v.marble ? 'm-marble' : wood);
  const z = d / 2 + 0.001;
  s += lineF(F, [[-w / 2 + 0.04, 0.12, z], [w / 2 - 0.04, 0.12, z], [w / 2 - 0.04, h - 0.18, z], [-w / 2 + 0.04, h - 0.18, z]], 'ln2', true);
  s += lineF(F, [[-w / 2 + 0.04, h - 0.15, z], [w / 2 - 0.04, h - 0.15, z], [w / 2 - 0.04, h - 0.04, z], [-w / 2 + 0.04, h - 0.04, z]], 'ln2', true);
  s += knob(F, 0, h - 0.095, z + 0.001);
  return s;
}

// ================================================================ WALLS
// Frames hang on a wall: 'back' (z = 0), 'left' (x = -2.5) or 'right' (x = 2.5).
// u = position along the wall (x for the back wall, z for the side walls), y = centre height.
export function wallPoint(wall, u, y, off = 0.012) {
  if (wall === 'back') return [u, y, off];
  if (wall === 'breast') return [u, y, 0.32 + off];
  if (wall === 'left') return [-2.5 + off, y, u];
  return [2.5 - off, y, u];
}

function wallQuad(wall, u0, u1, y0, y1, off) {
  return [wallPoint(wall, u0, y0, off), wallPoint(wall, u1, y0, off), wallPoint(wall, u1, y1, off), wallPoint(wall, u0, y1, off)].map((p) => project(...p));
}

export function picture(wall, u, y, w, h, kind, seed = 0) {
  const r = rng(`${kind}${u}${y}${seed}`);
  let s = '';
  const fw = kind === 'painting' ? 0.07 : kind === 'engraving' ? 0.035 : kind === 'photo' ? 0.025 : 0.022;
  const frameCls = kind === 'painting' ? 'f m-gilt' : kind === 'engraving' ? 'f m-gilt-thin' : kind === 'photo' ? 'f m-walnut' : 'f m-blackframe';
  const outer = wallQuad(wall, u - w / 2, u + w / 2, y - h / 2, y + h / 2, 0.02);
  const inner = wallQuad(wall, u - w / 2 + fw, u + w / 2 - fw, y - h / 2 + fw, y + h / 2 - fw, 0.021);
  // the cord or nail
  const nail = project(...wallPoint(wall, u, y + h / 2 + 0.28, 0.005));
  const c1 = project(...wallPoint(wall, u - w * 0.3, y + h / 2 - 0.02, 0.02));
  const c2 = project(...wallPoint(wall, u + w * 0.3, y + h / 2 - 0.02, 0.02));
  if (kind !== 'photo') s += path(`M${pt(c1)}L${pt(nail)}L${pt(c2)}`, 'ln3');
  s += path(polyD(outer), frameCls) + path(polyD(inner), kind === 'painting' ? 'f m-canvas' : 'f m-paper');
  if (kind === 'engraving') {
    const mount = wallQuad(wall, u - w / 2 + fw + 0.05, u + w / 2 - fw - 0.05, y - h / 2 + fw + 0.05, y + h / 2 - fw - 0.05, 0.022);
    s += path(polyD(mount), 'ln3');
  }
  // a vignette inside: landscape, portrait or devotional scene, in a few hatched strokes
  const ins = 0.03 + (kind === 'engraving' ? 0.05 : 0);
  const u0 = u - w / 2 + fw + ins, u1 = u + w / 2 - fw - ins, y0 = y - h / 2 + fw + ins, y1 = y + h / 2 - fw - ins;
  const W = (a, b) => project(...wallPoint(wall, u0 + (u1 - u0) * a, y0 + (y1 - y0) * b, 0.023));
  const motif = h > w * 1.15 ? 'portrait' : r() < 0.5 ? 'landscape' : 'river';
  if (motif === 'portrait') {
    s += path(smoothD([W(0.5, 0.82), W(0.66, 0.7), W(0.6, 0.55), W(0.5, 0.5), W(0.4, 0.55), W(0.34, 0.7)], true), 'vig');
    s += path(smoothD([W(0.12, 0), W(0.2, 0.3), W(0.5, 0.46), W(0.8, 0.3), W(0.88, 0)], false), 'vig');
    s += path(polyD([W(0, 0), W(1, 0), W(1, 1), W(0, 1)]), 'hatch sh1 vig-bg');
  } else {
    const hz = 0.35 + r() * 0.2;
    s += path(smoothD([W(0, hz), W(0.25, hz + 0.12), W(0.5, hz + 0.04), W(0.75, hz + 0.18), W(1, hz + 0.06)]), 'vig');
    if (motif === 'river') s += path(smoothD([W(0.2, 0), W(0.4, hz * 0.6), W(0.55, hz)]), 'vig');
    s += path(smoothD([W(0.15, hz), W(0.17, hz + 0.35), W(0.12, hz + 0.45), W(0.2, hz + 0.5), W(0.25, hz + 0.4), W(0.2, hz + 0.33), W(0.19, hz)]), 'vig');
    s += path(polyD([W(0, 0), W(1, 0), W(1, hz), W(0, hz)]), 'hatch sh1 vig-bg');
  }
  return s;
}

export function mirror(wall, u, y, w, h, v) {
  let s = '';
  const fw = v.gilt ? 0.08 : 0.04;
  const outer = wallQuad(wall, u - w / 2, u + w / 2, y - h / 2, y + h / 2, 0.02);
  const inner = wallQuad(wall, u - w / 2 + fw, u + w / 2 - fw, y - h / 2 + fw, y + h / 2 - fw, 0.021);
  if (v.crest) {
    // an arched or carved top
    const cr = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      cr.push(project(...wallPoint(wall, u - w / 2 + t * w, y + h / 2 + 0.16 * Math.sin(t * Math.PI) ** 2 + 0.04 * Math.sin(t * Math.PI * 5) ** 2, 0.02)));
    }
    s += path(smoothD([project(...wallPoint(wall, u - w / 2, y + h / 2 - 0.01, 0.02)), ...cr, project(...wallPoint(wall, u + w / 2, y + h / 2 - 0.01, 0.02))], true), v.gilt ? 'f m-gilt' : `f ${v.wood || 'm-mahog'}`);
  }
  s += path(polyD(outer), v.gilt ? 'f m-gilt' : `f ${v.wood || 'm-mahog'}`);
  s += path(polyD(inner), 'f m-mirror');
  // reflections: two diagonal glints
  const W = (a, b) => project(...wallPoint(wall, u - w / 2 + fw + (w - 2 * fw) * a, y - h / 2 + fw + (h - 2 * fw) * b, 0.022));
  s += path(`M${pt(W(0.15, 0.55))}L${pt(W(0.45, 0.95))}M${pt(W(0.3, 0.45))}L${pt(W(0.62, 0.92))}`, 'glint');
  return s;
}

export function barometer(wall, u, y) {
  let s = '';
  const top = project(...wallPoint(wall, u, y + 0.5, 0.03));
  const bot = project(...wallPoint(wall, u, y - 0.45, 0.03));
  const kk = k(wallPoint(wall, u, y, 0)[2]);
  s += `<line x1="${top[0].toFixed(1)}" y1="${top[1].toFixed(1)}" x2="${bot[0].toFixed(1)}" y2="${bot[1].toFixed(1)}" class="baro" style="stroke-width:${(0.07 * PX * kk).toFixed(1)}"/>`;
  const dial = project(...wallPoint(wall, u, y - 0.18, 0.035));
  s += `<circle cx="${dial[0].toFixed(1)}" cy="${dial[1].toFixed(1)}" r="${(0.13 * PX * kk).toFixed(1)}" class="f m-walnut"/><circle cx="${dial[0].toFixed(1)}" cy="${dial[1].toFixed(1)}" r="${(0.1 * PX * kk).toFixed(1)}" class="f m-paper"/>`;
  return s;
}

// ================================================================ TIME
export function pendule(F, v) {
  // a French mantel clock; under a glass dome for the earlier years
  let s = '';
  const mat = v.mat || 'm-gilt';
  if (v.style === 'column') {
    // portico clock: marble base, four columns, the drum on top
    s += box(F, -0.2, 0.2, 0, 0.05, -0.08, 0.08, 'm-marble');
    for (const x of [-0.15, 0.15]) s += box(F, x - 0.015, x + 0.015, 0.05, 0.4, 0.02, 0.05, mat);
    s += box(F, -0.2, 0.2, 0.4, 0.45, -0.08, 0.08, 'm-marble');
    const c = F.P(0, 0.3, 0.06);
    const r = 0.085 * PX * k(F.w(0, 0, 0.06)[2]);
    s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" class="f ${mat}"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 0.78).toFixed(1)}" class="f m-dial"/>`;
    s += hands(c, r);
  } else if (v.style === 'marble') {
    // the late-century black marble clock
    s += box(F, -0.22, 0.22, 0, 0.06, -0.09, 0.09, 'm-blackmarble');
    s += box(F, -0.18, 0.18, 0.06, 0.34, -0.07, 0.07, 'm-blackmarble');
    s += box(F, -0.2, 0.2, 0.34, 0.38, -0.08, 0.08, 'm-blackmarble');
    const c = F.P(0, 0.21, 0.071);
    const r = 0.08 * PX * k(F.w(0, 0, 0.07)[2]);
    s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" class="f m-brass"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 0.8).toFixed(1)}" class="f m-dial"/>`;
    s += hands(c, r);
  } else {
    // gilt figural clock on a plinth
    s += box(F, -0.2, 0.2, 0, 0.07, -0.08, 0.08, mat);
    s += box(F, -0.12, 0.12, 0.07, 0.3, -0.06, 0.06, mat);
    const c = F.P(0, 0.2, 0.061);
    const r = 0.07 * PX * k(F.w(0, 0, 0.06)[2]);
    s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 0.85).toFixed(1)}" class="f m-dial"/>` + hands(c, r * 0.85);
    // a seated figure on top
    s += shapeF(F, [[-0.08, 0.3, 0], [-0.05, 0.42, 0], [-0.02, 0.5, 0], [0.02, 0.52, 0], [0.04, 0.46, 0], [0.02, 0.4, 0], [0.09, 0.36, 0], [0.1, 0.3, 0]], mat, true);
  }
  if (v.dome) {
    const d = [];
    for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; d.push(F.P(-Math.cos(t) * 0.23, 0.08 + Math.sin(t) * 0.12 + (v.style === 'column' ? 0.42 : 0.45) * Math.min(1, Math.sin(t) * 3), 0.1)); }
    s += path(smoothD([F.P(-0.23, 0.0, 0.1), ...d, F.P(0.23, 0.0, 0.1)], false), 'dome');
  }
  return s;
}

function hands(c, r) {
  return `<path d="M${c[0].toFixed(1)},${c[1].toFixed(1)}l${(r * 0.15).toFixed(1)},${(-r * 0.55).toFixed(1)}M${c[0].toFixed(1)},${c[1].toFixed(1)}l${(r * 0.45).toFixed(1)},${(r * 0.1).toFixed(1)}" class="ln2"/>`;
}

export function longcase(F, v) {
  const wood = v.wood || 'm-oak';
  let s = shadow(F, -0.25, 0.25, -0.15, 0.15, 0.6);
  s += box(F, -0.25, 0.25, 0, 0.5, -0.15, 0.15, wood);
  s += box(F, -0.18, 0.18, 0.5, 1.6, -0.11, 0.11, wood);
  s += box(F, -0.25, 0.25, 1.6, 2.12, -0.15, 0.15, wood);
  const cr = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; cr.push([-0.25 + t * 0.5, 2.12 + 0.13 * Math.sin(t * Math.PI), 0.151]); }
  s += shapeF(F, [[-0.25, 2.12, 0.151], ...cr, [0.25, 2.12, 0.151]], wood, true);
  const c = F.P(0, 1.86, 0.152);
  const r = 0.17 * PX * k(F.w(0, 0, 0.15)[2]);
  s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" class="f m-dial"/>` + hands(c, r);
  s += lineF(F, [[-0.1, 0.65, 0.111], [0.1, 0.65, 0.111], [0.1, 1.45, 0.111], [-0.1, 1.45, 0.111]], 'ln2', true);
  return s;
}

// ================================================================ MANTEL AND DECORATION
export function vase(F, v) {
  const prof = v.tall
    ? [[0.05, 0], [0.07, 0.02], [0.05, 0.06], [0.09, 0.16], [0.1, 0.24], [0.06, 0.34], [0.045, 0.4], [0.07, 0.44]]
    : [[0.04, 0], [0.06, 0.03], [0.08, 0.1], [0.05, 0.18], [0.04, 0.22], [0.06, 0.25]];
  let s = turned(F, 0, 0, prof, v.mat || 'm-porcelain');
  if (v.flowers) {
    const top = prof[prof.length - 1][1];
    for (const [x, y] of [[-0.08, 0.12], [0, 0.18], [0.08, 0.11], [-0.04, 0.08], [0.05, 0.06]]) {
      const c = F.P(x, top + y, 0);
      s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(0.035 * PX * k(F.w(0, 0, 0)[2])).toFixed(1)}" class="f m-flower"/>`;
    }
  }
  return s;
}

export function candlestick(F, v) {
  let s = turned(F, 0, 0, [[0.055, 0], [0.04, 0.03], [0.015, 0.06], [0.025, 0.12], [0.012, 0.22], [0.022, 0.26]], v.mat || 'm-brass');
  s += turned(F, 0, 0, [[0.012, 0], [0.012, 0.12], [0.004, 0.14]], 'm-wax', 0.26 + (F.w(0, 0, 0)[1] - F.w(0, 0, 0)[1]), { noShade: true });
  return s;
}

export function candelabrum(F, v) {
  let s = turned(F, 0, 0, [[0.07, 0], [0.05, 0.04], [0.02, 0.1], [0.03, 0.25], [0.015, 0.38]], v.mat || 'm-gilt');
  for (const sx of [-1, 1]) {
    s += curveF(F, [[0, 0.36, 0], [sx * 0.08, 0.34, 0], [sx * 0.14, 0.42, 0]], 'ln-thick gilt-line');
    s += turned(F, sx * 0.14, 0, [[0.01, 0], [0.01, 0.1], [0.003, 0.12]], 'm-wax', 0.42, { noShade: true });
  }
  s += turned(F, 0, 0, [[0.01, 0], [0.01, 0.12], [0.003, 0.14]], 'm-wax', 0.38, { noShade: true });
  return s;
}

export function figurine(F, v) {
  // a small statue on a socle
  let s = box(F, -0.07, 0.07, 0, 0.05, -0.05, 0.05, v.base || 'm-marble');
  s += shapeF(F, [[-0.05, 0.05, 0], [-0.04, 0.18, 0], [-0.06, 0.24, 0], [-0.025, 0.28, 0], [-0.02, 0.33, 0], [0.02, 0.33, 0], [0.025, 0.28, 0], [0.05, 0.22, 0], [0.04, 0.15, 0], [0.05, 0.05, 0]], v.mat || 'm-bronze', true, 'sh1');
  const hd = F.P(0, 0.36, 0);
  s += `<circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="${(0.028 * PX * k(F.w(0, 0, 0)[2])).toFixed(1)}" class="f ${v.mat || 'm-bronze'}"/>`;
  return s;
}

export function globe(F, v) {
  // a devotional statue under a glass dome (O.L. Vrouw)
  let s = box(F, -0.12, 0.12, 0, 0.05, -0.08, 0.08, 'm-walnut');
  s += shapeF(F, [[-0.06, 0.05, 0], [-0.05, 0.22, 0], [-0.03, 0.3, 0], [0, 0.32, 0], [0.03, 0.3, 0], [0.05, 0.22, 0], [0.06, 0.05, 0]], 'm-plaster', true);
  const hd = F.P(0, 0.35, 0);
  s += `<circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="${(0.03 * PX * k(F.w(0, 0, 0)[2])).toFixed(1)}" class="f m-plaster"/>`;
  s += `<circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="${(0.05 * PX * k(F.w(0, 0, 0)[2])).toFixed(1)}" class="ln3"/>`;
  const d = [];
  for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; d.push(F.P(-Math.cos(t) * 0.11, 0.38 + Math.sin(t) * 0.09, 0.09)); }
  s += path(smoothD([F.P(-0.11, 0.05, 0.09), ...d, F.P(0.11, 0.05, 0.09)]), 'dome');
  return s;
}

export function crucifix(wall, u, y, v) {
  const W = (a, b, off = 0.02) => project(...wallPoint(wall, u + a, y + b, off));
  const t = 0.022;
  let s = '';
  s += path(polyD([W(-t, -0.3), W(t, -0.3), W(t, 0.3), W(-t, 0.3)]), `f ${v.wood || 'm-walnut'}`);
  s += path(polyD([W(-0.15, 0.12), W(0.15, 0.12), W(0.15, 0.12 + 2 * t), W(-0.15, 0.12 + 2 * t)]), `f ${v.wood || 'm-walnut'}`);
  s += path(smoothD([W(-0.12, 0.14, 0.025), W(-0.02, 0.1, 0.025), W(-0.015, -0.12, 0.025), W(0, -0.2, 0.025), W(0.015, -0.12, 0.025), W(0.02, 0.1, 0.025), W(0.12, 0.14, 0.025)]), 'ln-corpus');
  return s;
}

export function holywater(wall, u, y) {
  const W = (a, b) => project(...wallPoint(wall, u + a, y + b, 0.03));
  return path(smoothD([W(-0.06, 0.12), W(0, 0.18), W(0.06, 0.12), W(0.06, -0.02), W(0.03, -0.08), W(-0.03, -0.08), W(-0.06, -0.02)], true), 'f m-porcelain')
    + path(smoothD([W(-0.05, -0.02), W(0, -0.06), W(0.05, -0.02)]), 'ln2');
}

export function birdcage(F, v) {
  // a domed wicker or wire cage, hung in the window
  let s = '';
  const top = 0.42;
  s += lineF(F, [[0, top + 0.12, 0], [0, top + 0.6, 0]], 'ln3');
  const ring1 = ellipseF(F, 0, 0, 0, 0.16, 0.12, 24), ring2 = ellipseF(F, 0, 0.3, 0, 0.16, 0.12, 24);
  s += path(smoothD(ring1, true), 'f m-deal');
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.1 + 0.8 * (i / 8));
    const x = -Math.cos(a) * 0.16, z = Math.sin(a) * 0.12;
    s += curveF(F, [[x, 0, z], [x, 0.3, z], [x * 0.5, 0.42, z * 0.5], [0, top + 0.04, 0]], 'ln3');
  }
  s += path(smoothD(ring2, true), 'ln2');
  const b = F.P(0.02, 0.12, 0.02);
  s += `<ellipse cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" rx="5" ry="3.4" class="f m-bird"/>`;
  return s;
}

export function plant(F, v) {
  let s = turned(F, 0, 0, [[0.05, 0], [0.07, 0.12], [0.075, 0.13]], 'm-terracotta');
  for (const [a, l] of [[-1.2, 0.25], [-0.6, 0.32], [0, 0.36], [0.6, 0.3], [1.1, 0.22]]) {
    const p0 = [0, 0.13, 0], p1 = [Math.sin(a) * l * 0.6, 0.13 + Math.cos(a) * l, 0];
    s += curveF(F, [p0, [p1[0] * 0.4, (p0[1] + p1[1]) / 2 + 0.04, 0], p1], 'ln-leaf');
  }
  return s;
}

// ================================================================ HEATING
export function stove(F, v) {
  let s = shadow(F, -0.26, 0.26, -0.26, 0.26, 0.8);
  if (v.style === 'range') {
    // a kitchen range (cuisinière) on short legs, with a pipe
    s += legs(F, [-0.36, 0.36], [-0.22, 0.22], 0.15, 0.02, 'm-iron');
    s += box(F, -0.42, 0.42, 0.15, 0.78, -0.28, 0.28, 'm-iron');
    s += box(F, -0.44, 0.44, 0.78, 0.81, -0.3, 0.3, 'm-steel');
    s += lineF(F, [[-0.36, 0.3, 0.281], [0, 0.3, 0.281], [0, 0.68, 0.281], [-0.36, 0.68, 0.281]], 'ln-light', true);
    s += lineF(F, [[0.05, 0.3, 0.281], [0.36, 0.3, 0.281], [0.36, 0.68, 0.281], [0.05, 0.68, 0.281]], 'ln-light', true);
    s += box(F, 0.22, 0.33, 0.81, 1.45, -0.2, -0.09, 'm-iron');
    return s;
  }
  // a cast-iron column stove (Leuvense stoof)
  s += legs(F, [-0.17, 0.17], [-0.17, 0.17], 0.1, 0.02, 'm-iron');
  s += box(F, -0.25, 0.25, 0.1, 0.22, -0.25, 0.25, 'm-iron');
  s += turned(F, 0, 0, [[0.2, 0], [0.22, 0.05], [0.2, 0.35], [0.23, 0.42], [0.2, 0.62], [0.17, 0.7], [0.12, 0.74]], 'm-iron', 0.22);
  s += turned(F, 0, 0, [[0.06, 0], [0.06, v.pipe || 0.8]], 'm-iron', 0.96, { noShade: true });
  // door with a glow
  const dd = F.P(0, 0.48, 0.22);
  s += `<rect x="${(dd[0] - 9).toFixed(1)}" y="${(dd[1] - 9).toFixed(1)}" width="18" height="16" class="f m-steel"/>`;
  return s;
}

export function coalscuttle(F, v) {
  let s = shadow(F, -0.15, 0.15, -0.12, 0.12, 0.4);
  s += shapeF(F, [[-0.15, 0, 0.1], [0.15, 0, 0.1], [0.18, 0.28, 0.1], [0.05, 0.36, 0.1], [-0.12, 0.3, 0.1]], v.mat || 'm-brass', true, 'sh1');
  s += curveF(F, [[-0.1, 0.32, 0.1], [0, 0.48, 0.1], [0.1, 0.33, 0.1]], 'ln-thick');
  return s;
}

export function screen(F, v) {
  // a fire screen: a framed embroidered panel on feet
  let s = '';
  s += box(F, -0.28, -0.25, 0, 0.95, -0.03, 0.03, v.wood || 'm-mahog') + box(F, 0.25, 0.28, 0, 0.95, -0.03, 0.03, v.wood || 'm-mahog');
  s += box(F, -0.25, 0.25, 0.25, 0.9, -0.01, 0.01, 'm-needlework');
  s += curveF(F, [[-0.15, 0.45, 0.012], [0, 0.72, 0.012], [0.15, 0.45, 0.012]], 'ln2') + curveF(F, [[-0.1, 0.55, 0.012], [0, 0.48, 0.012], [0.1, 0.55, 0.012]], 'ln2');
  for (const x of [-0.265, 0.265]) s += box(F, x - 0.09, x + 0.09, 0, 0.03, -0.03, 0.03, v.wood || 'm-mahog');
  return s;
}

// ================================================================ LIGHTING
export function lamp(F, v) {
  if (v.style === 'quinquet') {
    // an Argand-type oil lamp with a reservoir and a glass chimney
    let s = turned(F, 0, 0, [[0.07, 0], [0.04, 0.04], [0.02, 0.18], [0.03, 0.3]], 'm-brass');
    s += box(F, 0.02, 0.12, 0.3, 0.33, -0.01, 0.01, 'm-brass');
    s += turned(F, -0.04, 0, [[0.05, 0], [0.06, 0.06], [0.04, 0.12], [0.02, 0.14]], 'm-brass', 0.3);
    s += turned(F, 0.13, 0, [[0.02, 0], [0.02, 0.12], [0.012, 0.18]], 'm-glass', 0.33, { noShade: true });
    s += turned(F, 0.13, 0, [[0.08, 0], [0.05, 0.06]], 'm-shade', 0.38, { noShade: true });
    return s;
  }
  // a petroleum table lamp: pedestal, reservoir, chimney, shade
  let s = turned(F, 0, 0, [[0.07, 0], [0.05, 0.03], [0.025, 0.12], [0.04, 0.2], [0.075, 0.27], [0.07, 0.33], [0.025, 0.36]], v.mat || 'm-brass');
  s += turned(F, 0, 0, [[0.025, 0], [0.035, 0.05], [0.02, 0.1], [0.017, 0.2]], 'm-glass', 0.36, { noShade: true });
  s += turned(F, 0, 0, [[0.16, 0], [0.13, 0.04], [0.07, 0.12], [0.05, 0.13]], 'm-shade', 0.46, { noShade: true });
  return s;
}

export function hanginglamp(F, v, h) {
  // a suspension lamp on a chain with a counterweight
  const y0 = v.y || 1.95;
  let s = lineF(F, [[0, h, 0], [0, y0 + 0.45, 0]], 'chain');
  s += turned(F, 0, 0, [[0.03, 0], [0.04, 0.03], [0.03, 0.06]], 'm-brass', y0 + 0.45, { noShade: true });
  for (const sx of [-1, 1]) s += lineF(F, [[0, y0 + 0.45, 0], [sx * 0.22, y0 + 0.05, 0]], 'ln2');
  s += turned(F, 0, 0, [[0.22, 0], [0.18, 0.03], [0.1, 0.05]], 'm-brass', y0);
  s += turned(F, 0, 0, [[0.06, 0], [0.075, 0.06], [0.04, 0.11]], 'm-glass', y0 + 0.05, { noShade: true });
  s += turned(F, 0, 0, [[0.018, 0], [0.018, 0.22]], 'm-glass', y0 + 0.16, { noShade: true });
  s += turned(F, 0, 0, [[0.3, 0], [0.24, 0.05], [0.1, 0.12], [0.06, 0.13]], 'm-shade', y0 + 0.17, { noShade: true });
  return s;
}

export function chandelier(F, v, h) {
  const y0 = v.y || 2.1;
  let s = lineF(F, [[0, h, 0], [0, y0 + 0.5, 0]], 'chain');
  s += turned(F, 0, 0, [[0.03, 0], [0.06, 0.15], [0.03, 0.3], [0.05, 0.42], [0.02, 0.5]], v.mat || 'm-gilt', y0);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const x = Math.cos(a) * 0.42, z = Math.sin(a) * 0.3;
    s += curveF(F, [[0, y0 + 0.12, 0], [x * 0.5, y0 + 0.02, z * 0.5], [x, y0 + 0.1, z], [x, y0 + 0.18, z]], 'ln-thick gilt-line');
    s += turned(F, x, z, [[0.035, 0], [0.02, 0.03]], v.mat || 'm-gilt', y0 + 0.18, { noShade: true });
    s += turned(F, x, z, [[0.009, 0], [0.009, 0.1], [0.003, 0.12]], 'm-wax', y0 + 0.21, { noShade: true });
    if (v.crystal) {
      const d = F.P(x, y0 + 0.02, z);
      s += `<path d="M${d[0].toFixed(1)},${(d[1] - 4).toFixed(1)}l3,6l-3,6l-3,-6z" class="f m-crystal"/>`;
    }
  }
  if (v.crystal) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const d = F.P(Math.cos(a) * 0.2, y0 - 0.04, Math.sin(a) * 0.14);
      s += `<path d="M${d[0].toFixed(1)},${(d[1] - 4).toFixed(1)}l2.5,5l-2.5,5l-2.5,-5z" class="f m-crystal"/>`;
    }
  }
  return s;
}

export function gaslight(F, v, h) {
  // a gasolier: a rigid pipe with two or three arms and glass shades
  const y0 = v.y || 2.05;
  let s = lineF(F, [[0, h, 0], [0, y0, 0]], 'ln-pipe');
  s += turned(F, 0, 0, [[0.04, 0], [0.07, 0.05], [0.03, 0.1]], 'm-brass', y0 - 0.06);
  const arms = v.arms || 3;
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2 + 0.5;
    const x = Math.cos(a) * 0.38, z = Math.sin(a) * 0.28;
    s += curveF(F, [[0, y0 - 0.02, 0], [x * 0.6, y0 - 0.12, z * 0.6], [x, y0 - 0.06, z], [x, y0 + 0.02, z]], 'ln-pipe');
    s += turned(F, x, z, [[0.025, 0], [0.09, 0.08], [0.1, 0.12], [0.07, 0.15]], 'm-gasglobe', y0 + 0.02, { noShade: true });
  }
  return s;
}

// ================================================================ FLOOR AND WINDOW TEXTILES
export function carpet(x0, x1, z0, z1, v) {
  const P = project;
  const q = (a, b, c, d) => [P(a, 0.002, c), P(b, 0.002, c), P(b, 0.002, d), P(a, 0.002, d)];
  let s = path(polyD(q(x0, x1, z0, z1)), `f ${v.mat || 'm-carpet'}`);
  // border and a field pattern
  const b = 0.2;
  s += path(polyD(q(x0 + b, x1 - b, z0 + b, z1 - b)), `f ${v.field || 'm-carpet-field'}`);
  s += path(polyD(q(x0 + 0.06, x1 - 0.06, z0 + 0.06, z1 - 0.06)), 'ln3');
  const nx = Math.round((x1 - x0 - 2 * b) / 0.45), nz = Math.round((z1 - z0 - 2 * b) / 0.45);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x0 + b + ((x1 - x0 - 2 * b) * (i + 0.5)) / nx, cz = z0 + b + ((z1 - z0 - 2 * b) * (j + 0.5)) / nz;
    s += path(polyD([P(cx, 0.003, cz - 0.12), P(cx + 0.12, 0.003, cz), P(cx, 0.003, cz + 0.12), P(cx - 0.12, 0.003, cz)]), 'carpet-motif');
  }
  return s;
}

export function curtains(a, span, v) {
  // drapes on the right-hand window, with lace for the later years
  const P = project;
  const [z0, z1] = span;
  const y1 = a.h - 0.3, y0 = v.long ? 0.02 : 0.8;
  const x = 2.5 - 0.06;
  let s = '';
  if (v.lace) {
    // lace store across the glass
    const g = [P(2.5 + 0.27, 0.92, z0 + 0.08), P(2.5 + 0.27, y1 - 0.15, z0 + 0.08), P(2.5 + 0.27, y1 - 0.15, z1 - 0.08), P(2.5 + 0.27, 0.92, z1 - 0.08)];
    s += path(polyD(g), 'lace');
  }
  if (v.drapes !== false) {
    for (const side of [0, 1]) {
      const za = side === 0 ? z0 - 0.22 : z1 + 0.22;
      const zb = side === 0 ? z0 + (v.tied ? 0.1 : 0.32) : z1 - (v.tied ? 0.1 : 0.32);
      const folds = 5;
      const top = [], bottom = [];
      for (let i = 0; i <= folds * 2; i++) {
        const t = i / (folds * 2);
        top.push([x, y1, za + (zb - za) * t]);
      }
      const tie = v.tied ? 1.05 : null;
      const pts = [];
      // outer edge straight down, inner edge sweeping to the tie-back
      const edge = [];
      for (let j = 0; j <= 10; j++) {
        const ty = j / 10;
        const y = y1 - (y1 - y0) * ty;
        let z = zb;
        if (tie) {
          const d = Math.abs(y - tie);
          z = za + (zb - za) * Math.min(1, 0.25 + 0.75 * Math.min(1, d / 0.9));
        }
        edge.push([x, y, z + (side === 0 ? 1 : -1) * 0.02 * Math.sin(j * 1.3)]);
      }
      const outline = [[x, y1, za], [x, y1, zb], ...edge, [x, y0, za]];
      s += path(smoothD(outline.map((p) => P(...p)), true), `f ${v.mat || 'm-curtain'}`);
      for (let f = 1; f < 5; f++) {
        const zf = za + (zb - za) * (f / 5) * (tie ? 0.55 : 0.9);
        s += path(smoothD([P(x, y1 - 0.02, zf), P(x, (y1 + y0) / 2, zf + 0.02), P(x, y0 + 0.03, zf)]), 'ln3');
      }
    }
  }
  // pole or pelmet
  if (v.pelmet) {
    const pz0 = z0 - 0.3, pz1 = z1 + 0.3;
    const pts = [[x - 0.01, y1 + 0.18, pz0], [x - 0.01, y1 + 0.18, pz1], [x - 0.01, y1 - 0.12, pz1]];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([x - 0.01, y1 - 0.12 - 0.08 * Math.sin(t * Math.PI * 3) ** 2, pz1 - (pz1 - pz0) * t]); }
    s += path(smoothD(pts.map((p) => P(...p)), true), `f ${v.pelmetMat || 'm-gilt'}`);
  } else if (v.drapes !== false) {
    s += path(`M${pt(P(x, y1 + 0.04, z0 - 0.3))}L${pt(P(x, y1 + 0.04, z1 + 0.3))}`, 'ln-thick');
  }
  return s;
}

export function portiere(v) {
  // a door curtain on the left-hand door
  const P = project;
  const z0 = 2.5, z1 = 3.55, y1 = 2.45, x = -2.5 + 0.05;
  let s = '';
  const outline = [[x, y1, z0], [x, y1, z1], [x, 0.02, z1], [x, 0.02, z1 - 0.32], [x, 1.1, z1 - 0.12], [x, 0.02, z0 + 0.3], [x, 0.02, z0]];
  s += path(smoothD(outline.map((p) => P(...p)), true), `f ${v.mat || 'm-portiere'}`);
  for (let i = 1; i < 6; i++) s += path(smoothD([P(x, y1, z0 + i * 0.17), P(x, 1.4, z0 + i * 0.17), P(x, 0.05, z0 + i * 0.17 * (i < 3 ? 0.8 : 1.2))]), 'ln3');
  return s;
}

// ================================================================ TABLEWARE
export function coffee(F, v) {
  // a coffee pot, milk jug and cups, on a tray (cabaret) when there is one
  let s = '';
  if (v.tray) s += ring(ellipseF(F, 0, 0.005, 0, 0.3, 0.2), `f ${v.trayMat || 'm-tole'}`);
  if (v.pot === 'tin') {
    s += turned(F, -0.08, 0, [[0.07, 0], [0.08, 0.06], [0.07, 0.2], [0.05, 0.26], [0.055, 0.28], [0.02, 0.32]], 'm-pewter', 0.005);
  } else {
    s += turned(F, -0.08, 0, [[0.06, 0], [0.085, 0.08], [0.06, 0.2], [0.045, 0.24], [0.06, 0.27], [0.015, 0.31]], v.mat || 'm-porcelain', 0.005);
  }
  s += lineF(F, [[-0.15, 0.18, 0], [-0.2, 0.22, 0], [-0.21, 0.24, 0]], 'ln-thick');
  s += turned(F, 0.1, -0.02, [[0.035, 0], [0.045, 0.06], [0.03, 0.11], [0.04, 0.12]], v.mat || 'm-porcelain', 0.005);
  for (const [x, z] of [[0.04, 0.1], [0.18, 0.08], [-0.2, 0.08]]) {
    s += ring(ellipseF(F, x, 0.006, z, 0.06, 0.045, 16), 'f m-porcelain');
    s += turned(F, x, z, [[0.03, 0], [0.04, 0.05]], v.mat || 'm-porcelain', 0.01, { noShade: true });
  }
  return s;
}

export function glassware(F, v) {
  let s = turned(F, 0, 0, [[0.06, 0], [0.07, 0.08], [0.05, 0.16], [0.02, 0.22], [0.02, 0.27], [0.03, 0.28]], v.crystal ? 'm-crystal' : 'm-glass', 0.005, { noShade: true });
  s += turned(F, 0, 0, [[0.012, 0], [0.025, 0.04]], v.crystal ? 'm-crystal' : 'm-glass', 0.285, { noShade: true });
  for (const [x, z] of [[0.13, 0.05], [0.2, -0.03], [-0.14, 0.04]]) {
    s += turned(F, x, z, [[0.025, 0], [0.006, 0.01], [0.006, 0.06], [0.03, 0.08], [0.032, 0.12]], 'm-glass', 0.005, { noShade: true });
  }
  return s;
}

export function plates(F, v) {
  // a pile of plates and a tureen; or plates on a wall rack when v.rack
  let s = '';
  for (let i = 0; i < 4; i++) s += ring(ellipseF(F, -0.12, 0.01 + i * 0.012, 0, 0.12, 0.09, 20), 'f m-faience');
  s += turned(F, 0.14, 0, [[0.09, 0], [0.12, 0.06], [0.1, 0.12], [0.06, 0.14], [0.02, 0.17]], 'm-faience', 0.005);
  return s;
}

export function books(F, v) {
  let s = '';
  const r = rng('books' + (v.seed || ''));
  let x = -0.2;
  for (let i = 0; i < 9; i++) {
    const w = 0.025 + r() * 0.025, h = 0.18 + r() * 0.08;
    s += box(F, x, x + w, 0, h, -0.08, 0.08, r() < 0.5 ? 'm-binding' : 'm-binding2', { noShade: true });
    x += w + 0.003;
  }
  return s;
}

// ================================================================ PASTIMES AND WORK
export function piano(F, v) {
  const wood = v.wood || 'm-rosewood';
  let s = shadow(F, -0.75, 0.75, -0.3, 0.3, 1.2);
  if (v.square) {
    // a square piano (tafelpiano), as in the earlier inventories
    s += legs(F, [-0.75, 0.75], [-0.25, 0.25], 0.62, 0.035, wood, true);
    s += box(F, -0.85, 0.85, 0.62, 0.9, -0.32, 0.32, wood);
    s += box(F, -0.55, 0.45, 0.82, 0.84, 0.32, 0.34, 'm-ivory');
    for (let i = 0; i < 26; i++) s += lineF(F, [[-0.55 + i * 0.04, 0.82, 0.341], [-0.55 + i * 0.04, 0.84, 0.341]], 'ln3');
    return s;
  }
  // an upright piano with candle sconces and a fretwork front
  s += box(F, -0.75, 0.75, 0, 1.32, -0.3, 0.05, wood);
  s += box(F, -0.78, 0.78, 1.32, 1.36, -0.31, 0.07, wood);
  s += box(F, -0.72, 0.72, 0.7, 0.76, 0.05, 0.3, wood);
  s += box(F, -0.66, 0.66, 0.76, 0.78, 0.08, 0.28, 'm-ivory');
  for (let i = 0; i < 33; i++) s += lineF(F, [[-0.66 + i * 0.04, 0.78, 0.08], [-0.66 + i * 0.04, 0.78, 0.28]], 'ln3');
  for (let i = 0; i < 32; i += 1) if ([1, 2, 4, 5, 6].includes(i % 7)) s += box(F, -0.66 + i * 0.04 + 0.025, -0.66 + i * 0.04 + 0.045, 0.78, 0.8, 0.08, 0.2, 'm-ebony', { noShade: true });
  s += lineF(F, [[-0.55, 0.85, 0.051], [0.55, 0.85, 0.051], [0.55, 1.22, 0.051], [-0.55, 1.22, 0.051]], 'ln2', true);
  s += path(polyD([F.P(-0.4, 0.9, 0.052), F.P(0.4, 0.9, 0.052), F.P(0.4, 1.17, 0.052), F.P(-0.4, 1.17, 0.052)]), 'f m-silk-fret');
  for (const x of [-0.75, 0.75]) s += box(F, x - 0.04, x + 0.04, 0.05, 0.7, 0.18, 0.26, wood);
  for (const sx of [-1, 1]) s += candlestick(frame(F.w(sx * 0.62, 0, 0.12)[0], F.w(sx * 0.62, 0, 0.12)[2], F.rot, 1.36), { mat: 'm-brass' });
  return s;
}

export function sewing(F, v) {
  // a treadle sewing machine on its iron stand
  let s = shadow(F, -0.42, 0.42, -0.22, 0.22, 0.8);
  for (const sx of [-1, 1]) {
    s += lineF(F, [[sx * 0.36, 0, 0.18], [sx * 0.33, 0.35, 0.16], [sx * 0.36, 0.72, 0.18]], 'ln-iron');
    s += lineF(F, [[sx * 0.36, 0, -0.18], [sx * 0.33, 0.35, -0.16], [sx * 0.36, 0.72, -0.18]], 'ln-iron');
  }
  const wc = F.P(-0.3, 0.32, 0.0);
  s += `<circle cx="${wc[0].toFixed(1)}" cy="${wc[1].toFixed(1)}" r="${(0.17 * PX * k(F.w(0, 0, 0)[2])).toFixed(1)}" class="ln-iron"/>`;
  s += box(F, -0.25, 0.25, 0.02, 0.05, -0.12, 0.12, 'm-iron');
  s += box(F, -0.42, 0.42, 0.72, 0.76, -0.22, 0.22, v.wood || 'm-walnut');
  // the machine head
  s += box(F, -0.2, 0.15, 0.76, 0.8, -0.07, 0.07, 'm-japan');
  s += box(F, 0.08, 0.15, 0.8, 1.02, -0.05, 0.05, 'm-japan');
  s += box(F, -0.2, 0.15, 0.96, 1.04, -0.05, 0.05, 'm-japan');
  s += box(F, -0.22, -0.15, 0.8, 1.0, -0.04, 0.04, 'm-japan');
  const hw = F.P(0.2, 0.92, 0.0);
  s += `<circle cx="${hw[0].toFixed(1)}" cy="${hw[1].toFixed(1)}" r="${(0.07 * PX * k(F.w(0, 0, 0)[2])).toFixed(1)}" class="f m-steel"/>`;
  return s;
}

export function spinning(F, v) {
  let s = shadow(F, -0.4, 0.4, -0.2, 0.2, 0.6);
  const wood = v.wood || 'm-oak';
  s += box(F, -0.45, 0.35, 0.3, 0.38, -0.08, 0.08, wood);
  for (const [x, z] of [[-0.4, -0.12], [-0.4, 0.12], [0.3, 0]]) s += lineF(F, [[x, 0, z], [x * 0.9, 0.3, z * 0.5]], 'ln-leg');
  const c = F.P(-0.15, 0.78, 0.09);
  const r = 0.3 * PX * k(F.w(0, 0, 0.09)[2]);
  s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" class="ln-thick"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 0.12).toFixed(1)}" class="f ${wood}"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    s += `<line x1="${(c[0] - Math.cos(a) * r).toFixed(1)}" y1="${(c[1] - Math.sin(a) * r).toFixed(1)}" x2="${(c[0] + Math.cos(a) * r).toFixed(1)}" y2="${(c[1] + Math.sin(a) * r).toFixed(1)}" class="ln3"/>`;
  }
  s += lineF(F, [[-0.15, 0.38, 0.09], [-0.15, 0.5, 0.09]], 'ln-thick') + lineF(F, [[0.25, 0.38, 0], [0.3, 0.7, 0]], 'ln-thick');
  s += box(F, 0.22, 0.4, 0.7, 0.76, -0.03, 0.03, wood);
  return s;
}

export function coffeemill(F, v) {
  let s = box(F, -0.07, 0.07, 0, 0.14, -0.07, 0.07, 'm-oak');
  s += turned(F, 0, 0, [[0.05, 0], [0.06, 0.03], [0.02, 0.06]], 'm-brass', 0.14);
  s += lineF(F, [[0, 0.2, 0], [0.09, 0.22, 0], [0.09, 0.26, 0]], 'ln-thick');
  return s;
}

export function umbrella(F, v) {
  return turned(F, 0, 0, [[0.012, 0], [0.04, 0.12], [0.055, 0.55], [0.02, 0.78], [0.01, 0.82]], 'm-umbrella', 0)
    + curveF(F, [[0, 0.82, 0], [0, 0.9, 0], [0.05, 0.92, 0], [0.06, 0.86, 0]], 'ln-thick');
}

export function coatrack(F, v) {
  let s = shadow(F, -0.25, 0.25, -0.25, 0.25, 0.6);
  const wood = v.wood || 'm-walnut';
  for (const a of [0, 2.1, 4.2]) s += lineF(F, [[0, 0.25, 0], [Math.cos(a) * 0.28, 0.0, Math.sin(a) * 0.28]], 'ln-leg');
  s += turned(F, 0, 0, [[0.02, 0], [0.025, 0.5], [0.018, 1.6], [0.03, 1.75], [0.012, 1.82]], wood, 0, { noShade: true });
  for (const sx of [-1, 1]) s += curveF(F, [[0, 1.65, 0], [sx * 0.12, 1.68, 0], [sx * 0.16, 1.78, 0]], 'ln-thick');
  // a coat and hat
  s += shapeF(F, [[0.02, 1.62, 0.05], [0.14, 1.55, 0.05], [0.16, 1.0, 0.05], [0.05, 0.95, 0.05], [-0.02, 1.2, 0.05]], 'm-wool', true, 'sh2');
  return s;
}

export function iron(F, v) {
  return shapeF(F, [[-0.08, 0, 0], [0.09, 0, 0], [0.05, 0.06, 0], [-0.08, 0.06, 0]], 'm-iron', true) + curveF(F, [[-0.06, 0.06, 0], [-0.04, 0.12, 0], [0.04, 0.12, 0], [0.05, 0.06, 0]], 'ln-thick');
}

export function priedieu(F, v) {
  const wood = v.wood || 'm-oak';
  let s = shadow(F, -0.25, 0.25, -0.25, 0.25, 0.5);
  s += box(F, -0.24, 0.24, 0, 0.22, 0.05, 0.3, wood);
  s += box(F, -0.24, 0.24, 0, 0.95, -0.25, -0.18, wood);
  s += box(F, -0.26, 0.26, 0.82, 0.88, -0.3, -0.05, wood);
  return s;
}

export function billiard(F, v) {
  let s = shadow(F, -1.3, 1.3, -0.7, 0.7, 1.6);
  s += legs(F, [-1.1, 0, 1.1], [-0.55, 0.55], 0.62, 0.06, 'm-mahog', true);
  s += box(F, -1.35, 1.35, 0.62, 0.8, -0.72, 0.72, 'm-mahog');
  s += path(polyD([F.P(-1.22, 0.801, -0.6), F.P(1.22, 0.801, -0.6), F.P(1.22, 0.801, 0.6), F.P(-1.22, 0.801, 0.6)]), 'f m-baize');
  for (const [x, z] of [[-0.4, 0.1], [0.5, -0.2], [0.6, 0.25]]) {
    const c = F.P(x, 0.83, z);
    s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="4" class="f m-ivory"/>`;
  }
  s += lineF(F, [[-1.0, 0.86, 0.3], [0.2, 0.95, 0.75]], 'ln-thick');
  return s;
}

export function counter(F, v) {
  let s = shadow(F, -1.1, 1.1, -0.3, 0.3, 1.2);
  s += box(F, -1.1, 1.1, 0, 1.0, -0.3, 0.3, 'm-oak');
  s += box(F, -1.14, 1.14, 1.0, 1.06, -0.34, 0.34, 'm-pewter');
  for (let i = 0; i < 4; i++) s += lineF(F, [[-1.0 + i * 0.55, 0.12, 0.301], [-0.6 + i * 0.55, 0.12, 0.301], [-0.6 + i * 0.55, 0.88, 0.301], [-1.0 + i * 0.55, 0.88, 0.301]], 'ln2', true);
  // beer pump
  s += box(F, 0.6, 0.66, 1.06, 1.42, -0.05, 0.01, 'm-brass');
  for (const [x, z] of [[-0.6, 0.05], [-0.45, -0.05], [-0.3, 0.08], [0.2, 0.0]]) s += turned(F, x, z, [[0.03, 0], [0.035, 0.12]], 'm-glass', 1.06, { noShade: true });
  return s;
}
