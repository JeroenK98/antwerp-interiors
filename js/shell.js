// The architecture of a room: walls, floor, ceiling, chimney breast, window and door.
// All of this is illustrative (see "How these rooms were made"): it follows the clusters'
// typical scale and finish in broad strokes, not any recorded house.

import { project, polyD, path, pt, line, quad, face, box, frame, k, PX, VP, EYE, rng, smoothD } from './geom.js';

const XL = -2.5, XR = 2.5, ZF = 4.6;

export function archFor(year, cluster) {
  const c = Number(cluster);
  const y = Number(year);
  return {
    h: [2.85, 3.2, 3.65][c - 1] + (y === 1912 ? 0.05 : 0),
    wall: c === 1 ? (y === 1835 ? 'lime' : 'paper1') : c === 2 ? 'paper2' : 'paper3',
    dado: y === 1912 && c > 1,
    floor: c === 1 && y === 1835 ? 'tiles' : c === 3 ? 'parquet' : 'boards',
    ceiling: c === 1 && y < 1912 ? 'beams' : c === 3 ? 'rosette' : 'plain',
    mantel: c === 1 ? 'wood' : c === 2 ? 'stone' : 'marble',
    windows: c === 3 ? 2 : 1,
    panes: y === 1835 ? [3, 4] : y === 1880 ? [2, 3] : [2, 2],
    year: y, cluster: c,
  };
}

// Windows on the right wall: [z0, z1] ranges
export function windowSpans(a) {
  return a.windows === 2 ? [[0.55, 1.55], [2.35, 3.35]] : [[1.05, 2.25]];
}

export function shell(a, opts = {}) {
  const h = a.h;
  const P = project;
  let s = '';

  // ---------------------------------------------------------- planes
  const back = [P(XL, 0, 0), P(XR, 0, 0), P(XR, h, 0), P(XL, h, 0)];
  const left = [P(XL, 0, 0), P(XL, h, 0), P(XL, h, ZF), P(XL, 0, ZF)];
  const right = [P(XR, 0, 0), P(XR, 0, ZF), P(XR, h, ZF), P(XR, h, 0)];
  const floor = [P(XL, 0, 0), P(XR, 0, 0), P(XR, 0, ZF), P(XL, 0, ZF)];
  const ceil = [P(XL, h, 0), P(XL, h, ZF), P(XR, h, ZF), P(XR, h, 0)];

  const wallCls = `wall w-${a.wall}`;
  s += path(polyD(ceil), 'ceiling');
  s += path(polyD(back), wallCls);
  s += path(polyD(left), wallCls + ' side-l');
  s += path(polyD(right), wallCls + ' side-r');
  s += path(polyD(floor), `floor fl-${a.floor}${opts.linoleum ? ' fl-lino' : ''}`);

  // ---------------------------------------------------------- ceiling
  if (a.ceiling === 'beams') {
    for (let x = -2.1; x <= 2.11; x += 0.84) {
      const b = 0.11;
      s += path(polyD([P(x - b, h, 0), P(x + b, h, 0), P(x + b, h, ZF), P(x - b, h, ZF)]), 'f m-deal');
      s += path(polyD([P(x - b, h, 0), P(x - b, h - 0.14, 0), P(x - b, h - 0.14, ZF), P(x - b, h, ZF)]), 'f m-deal');
      s += path(polyD([P(x - b, h - 0.14, 0), P(x + b, h - 0.14, 0), P(x + b, h - 0.14, ZF), P(x - b, h - 0.14, ZF)]), 'f m-deal');
      s += path(polyD([P(x - b, h - 0.14, 0), P(x + b, h - 0.14, 0), P(x + b, h - 0.14, ZF), P(x - b, h - 0.14, ZF)]), 'hatch sh2');
    }
  } else {
    // cornice: a moulded band round the top of the walls
    const c1 = a.cluster === 3 ? 0.22 : 0.12;
    for (const [dy, cls] of [[0, 'ln'], [c1 * 0.45, 'ln2'], [c1, 'ln']]) {
      s += path(polyD([P(XL, h - dy, ZF), P(XL, h - dy, 0), P(XR, h - dy, 0), P(XR, h - dy, ZF)], false), cls);
    }
    if (a.ceiling === 'rosette') {
      const F = frame(0, 2.0, 0, h);
      const r1 = [], r2 = [];
      for (let i = 0; i < 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        const rr = 0.42 + 0.03 * Math.cos(t * 12);
        r1.push(F.P(Math.cos(t) * rr, 0, Math.sin(t) * rr));
        r2.push(F.P(Math.cos(t) * 0.22, 0, Math.sin(t) * 0.22));
      }
      s += path(smoothD(r1, true), 'ln2') + path(smoothD(r2, true), 'ln2');
    }
  }

  // ---------------------------------------------------------- floor
  s += floorLines(a, opts);

  // ---------------------------------------------------------- dado / skirting
  const sk = 0.14;
  s += path(polyD([P(XL, sk, ZF), P(XL, sk, 0), P(XR, sk, 0), P(XR, sk, ZF)], false), 'ln');
  s += path(polyD([P(XL, 0, ZF), P(XL, 0, 0), P(XR, 0, 0), P(XR, 0, ZF)], false), 'ln');
  s += path(polyD([P(XL, 0, 0), P(XL, sk, 0), P(XL, sk, ZF), P(XL, 0, ZF)]), 'skirting');
  s += path(polyD([P(XL, 0, 0), P(XR, 0, 0), P(XR, sk, 0), P(XL, sk, 0)]), 'skirting');
  s += path(polyD([P(XR, 0, 0), P(XR, 0, ZF), P(XR, sk, ZF), P(XR, sk, 0)]), 'skirting');
  if (a.dado) {
    const dy = 0.95;
    s += path(polyD([P(XL, 0, 0), P(XR, 0, 0), P(XR, dy, 0), P(XL, dy, 0)]), 'dado');
    s += path(polyD([P(XL, 0, 0), P(XL, dy, 0), P(XL, dy, ZF), P(XL, 0, ZF)]), 'dado side-l');
    s += path(polyD([P(XR, 0, 0), P(XR, 0, ZF), P(XR, dy, ZF), P(XR, dy, 0)]), 'dado side-r');
    s += path(polyD([P(XL, dy, ZF), P(XL, dy, 0), P(XR, dy, 0), P(XR, dy, ZF)], false), 'ln');
    s += path(polyD([P(XL, dy - 0.05, ZF), P(XL, dy - 0.05, 0), P(XR, dy - 0.05, 0), P(XR, dy - 0.05, ZF)], false), 'ln2');
    // panels on the back wall
    for (let x = XL + 0.15; x < XR - 0.3; x += 0.62) {
      s += quad([x, 0.25, 0], [x + 0.5, 0.25, 0], [x + 0.5, dy - 0.15, 0], [x, dy - 0.15, 0], 'ln2');
    }
  }

  // ---------------------------------------------------------- corners
  s += line([XL, 0, 0], [XL, h, 0], 'ln') + line([XR, 0, 0], [XR, h, 0], 'ln');

  // ---------------------------------------------------------- door, left wall
  s += door(a);
  // ---------------------------------------------------------- windows, right wall
  for (const span of windowSpans(a)) s += windowRight(a, span);
  return s;
}

function floorLines(a, opts) {
  const P = project;
  let s = '';
  if (opts.linoleum) {
    // printed linoleum: a tiled geometric pattern
    for (let x = XL; x <= XR + 0.01; x += 0.25) s += line([x, 0, 0], [x, 0, ZF], 'ln3');
    for (let z = 0.25; z < ZF; z += 0.25) s += line([XL, 0, z], [XR, 0, z], 'ln3');
    for (let x = XL; x < XR; x += 0.5) {
      for (let z = 0; z < ZF; z += 0.5) {
        s += path(polyD([P(x + 0.25, 0, z + 0.06), P(x + 0.44, 0, z + 0.25), P(x + 0.25, 0, z + 0.44), P(x + 0.06, 0, z + 0.25)]), 'lino-dot');
      }
    }
    return s;
  }
  if (a.floor === 'tiles') {
    // square tiles, alternately light and dark (Antwerp floor tiles)
    const t = 0.32;
    for (let i = 0; i < Math.ceil((XR - XL) / t); i++) {
      for (let j = 0; j < Math.ceil(ZF / t); j++) {
        const x0 = XL + i * t, z0 = j * t;
        const x1 = Math.min(XR, x0 + t), z1 = Math.min(ZF, z0 + t);
        s += path(polyD([P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)]), (i + j) % 2 ? 'tile-d' : 'tile-l');
      }
    }
    return s;
  }
  const step = a.floor === 'parquet' ? 0.11 : 0.19;
  const r = rng(`${a.year}${a.cluster}floor`);
  for (let x = XL + step; x < XR; x += step) {
    s += line([x, 0, 0], [x, 0, ZF], 'ln3');
    // board joints, staggered
    let z = r() * 1.2;
    while (z < ZF) {
      s += line([x - step, 0, z], [x, 0, z], 'ln3');
      z += a.floor === 'parquet' ? 0.6 : 1.6 + r() * 1.2;
    }
  }
  if (a.floor === 'parquet') {
    // a border round the room
    s += path(polyD([P(XL + 0.3, 0, 0.3), P(XR - 0.3, 0, 0.3), P(XR - 0.3, 0, ZF), P(XL + 0.3, 0, ZF)], false), 'ln2');
  }
  return s;
}

function door(a) {
  const z0 = 2.55, z1 = 3.5, top = 2.35;
  const P = project;
  let s = '';
  // architrave
  const ar = 0.09;
  s += path(polyD([P(XL, 0, z0 - ar), P(XL, top + ar, z0 - ar), P(XL, top + ar, z1 + ar), P(XL, 0, z1 + ar)]), 'f m-paint');
  s += path(polyD([P(XL, 0, z0), P(XL, top, z0), P(XL, top, z1), P(XL, 0, z1)]), 'f m-door');
  // panels
  const zc = (z0 + z1) / 2;
  for (const [y0, y1] of [[0.2, 1.0], [1.15, 2.2]]) {
    for (const [za, zb] of [[z0 + 0.08, zc - 0.04], [zc + 0.04, z1 - 0.08]]) {
      s += quad([XL, y0, za], [XL, y1, za], [XL, y1, zb], [XL, y0, zb], 'f m-door2');
    }
  }
  // handle
  const hp = P(XL, 1.0, z0 + 0.1);
  s += `<circle cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" r="5" class="f m-brass"/>`;
  return s;
}

function windowRight(a, [z0, z1]) {
  const P = project;
  const y0 = 0.85, y1 = a.h - 0.45, d = 0.28; // sill, head, reveal depth
  let s = '';
  // reveal (embrasure): the wall thickness seen in perspective
  s += path(polyD([P(XR, y0, z0), P(XR + d, y0, z0 + 0.02), P(XR + d, y1, z0 + 0.02), P(XR, y1, z0)]), 'f m-reveal');
  s += path(polyD([P(XR, y1, z0), P(XR + d, y1, z0 + 0.02), P(XR + d, y1, z1 - 0.02), P(XR, y1, z1)]), 'f m-reveal');
  s += path(polyD([P(XR, y0, z0), P(XR + d, y0, z0 + 0.02), P(XR + d, y0, z1 - 0.02), P(XR, y0, z1)]), 'f m-sill');
  // glass
  const g = [P(XR + d, y0 + 0.05, z0 + 0.06), P(XR + d, y1 - 0.04, z0 + 0.06), P(XR + d, y1 - 0.04, z1 - 0.06), P(XR + d, y0 + 0.05, z1 - 0.06)];
  s += path(polyD(g), 'glass');
  // the street beyond: the facades opposite, in a few lines
  const yb = y0 + 0.05 + (y1 - y0) * 0.18;
  for (const [ya, cls] of [[yb, 'ln3'], [yb + 0.35, 'ln3']]) {
    s += line([XR + d, ya, z0 + 0.06], [XR + d, ya, z1 - 0.06], cls);
  }
  // frame and glazing bars
  const [nc, nr] = a.panes;
  const zz = (t) => z0 + 0.06 + (z1 - z0 - 0.12) * t;
  const yy = (t) => y0 + 0.05 + (y1 - y0 - 0.09) * t;
  s += path(polyD(g), 'ln');
  s += line([XR + d, yy(0), zz(0.5)], [XR + d, yy(1), zz(0.5)], 'ln');
  for (let i = 1; i < nc; i++) {
    const t = i / nc;
    if (Math.abs(t - 0.5) < 0.01) continue;
    s += line([XR + d, yy(0), zz(t)], [XR + d, yy(1), zz(t)], 'ln2');
  }
  for (let j = 1; j < nr + 1; j++) {
    const t = j / (nr + 1);
    s += line([XR + d, yy(t), zz(0)], [XR + d, yy(t), zz(1)], j === nr ? 'ln' : 'ln2');
  }
  return s;
}

// ------------------------------------------------------------------ chimney breast and mantel
export function chimney(a, fire) {
  const h = a.h;
  const P = project;
  let s = '';
  const bw = 0.82, bd = 0.32;
  // the breast itself
  s += path(polyD([P(-bw, 0, bd), P(bw, 0, bd), P(bw, h, bd), P(-bw, h, bd)]), `wall w-${a.wall}`);
  s += path(polyD([P(-bw, 0, 0), P(-bw, 0, bd), P(-bw, h, bd), P(-bw, h, 0)]), `wall w-${a.wall} side-r`);
  s += path(polyD([P(bw, 0, 0), P(bw, h, 0), P(bw, h, bd), P(bw, 0, bd)]), `wall w-${a.wall} side-l`);
  s += line([-bw, 0, bd], [-bw, h, bd]) + line([bw, 0, bd], [bw, h, bd]);
  if (a.dado) {
    s += path(polyD([P(-bw, 0, bd), P(bw, 0, bd), P(bw, 0.95, bd), P(-bw, 0.95, bd)]), 'dado');
    s += line([-bw, 0.95, bd], [bw, 0.95, bd]);
  }
  if (a.ceiling !== 'beams') {
    const c1 = a.cluster === 3 ? 0.22 : 0.12;
    s += line([-bw, h - c1, bd], [bw, h - c1, bd], 'ln') + line([-bw, h - c1 * 0.45, bd], [bw, h - c1 * 0.45, bd], 'ln2');
    s += line([-bw, h - c1, 0], [-bw, h - c1, bd], 'ln') + line([bw, h - c1, 0], [bw, h - c1, bd], 'ln');
  }
  // skirting on the breast
  s += path(polyD([P(-bw, 0, bd), P(bw, 0, bd), P(bw, 0.14, bd), P(-bw, 0.14, bd)]), 'skirting');

  // ------------------------------------------------ mantelpiece
  const F = frame(0, bd, 0);
  const mat = a.mantel === 'wood' ? 'm-paint' : a.mantel === 'stone' ? 'm-stone' : 'm-marble';
  const ow = a.mantel === 'wood' ? 0.68 : 0.78, oh = a.mantel === 'wood' ? 0.92 : 1.0;
  const shelfY = oh + 0.12;
  // hearth slab
  s += box(F, -ow - 0.05, ow + 0.05, 0, 0.03, -0.01, 0.42, a.mantel === 'wood' ? 'm-tile' : mat);
  // jambs
  s += box(F, -ow, -ow + 0.2, 0, oh, 0, 0.12, mat);
  s += box(F, ow - 0.2, ow, 0, oh, 0, 0.12, mat);
  // frieze
  s += box(F, -ow, ow, oh - 0.17, oh, 0, 0.12, mat);
  if (a.mantel === 'marble') {
    // carved cartouche in the frieze and console brackets
    s += curveF(F, [[-0.18, oh - 0.13, 0.121], [0, oh - 0.03, 0.121], [0.18, oh - 0.13, 0.121]], 'ln2');
    s += curveF(F, [[-ow + 0.05, oh - 0.02, 0.121], [-ow + 0.15, oh - 0.25, 0.121], [-ow + 0.07, oh - 0.45, 0.121]], 'ln2');
    s += curveF(F, [[ow - 0.05, oh - 0.02, 0.121], [ow - 0.15, oh - 0.25, 0.121], [ow - 0.07, oh - 0.45, 0.121]], 'ln2');
  }
  // shelf
  s += box(F, -ow - 0.08, ow + 0.08, oh, shelfY, -0.01, 0.2, mat);
  // opening
  const op = [F.P(-ow + 0.2, 0.03, 0.02), F.P(ow - 0.2, 0.03, 0.02), F.P(ow - 0.2, oh - 0.17, 0.02), F.P(-ow + 0.2, oh - 0.17, 0.02)];
  if (fire === 'open') {
    s += path(polyD(op), 'f m-soot');
    s += grate(F, ow - 0.2, oh - 0.17);
  } else if (fire === 'stove') {
    s += path(polyD(op), 'f m-soot');
  } else {
    // closed with a painted fireboard
    s += path(polyD(op), 'f m-paint') + path(polyD(op), 'hatch sh1');
    s += lineF(F, [[-ow + 0.28, 0.1, 0.021], [ow - 0.28, 0.1, 0.021], [ow - 0.28, oh - 0.25, 0.021], [-ow + 0.28, oh - 0.25, 0.021]], 'ln2', true);
  }
  return { svg: s, shelf: { y: shelfY, z: bd + 0.1, w: ow + 0.05 }, breast: { w: bw, d: bd } };
}

import { lineF, curveF } from './geom.js';

function grate(F, hw, top) {
  let s = '';
  const gw = hw * 0.62;
  // basket grate with coals and a low fire
  s += lineF(F, [[-gw, 0.12, 0.12], [gw, 0.12, 0.12], [gw, 0.3, 0.14], [-gw, 0.3, 0.14]], 'f m-iron', true);
  for (let i = -3; i <= 3; i++) s += lineF(F, [[i * gw / 3.5, 0.12, 0.13], [i * gw / 3.5, 0.3, 0.14]], 'ln-light');
  s += lineF(F, [[-gw - 0.04, 0.03, 0.16], [-gw, 0.3, 0.14]], 'ln') + lineF(F, [[gw + 0.04, 0.03, 0.16], [gw, 0.3, 0.14]], 'ln');
  const fl = [[-gw * 0.8, 0.3], [-gw * 0.5, 0.48], [-gw * 0.3, 0.38], [-gw * 0.05, 0.6], [gw * 0.2, 0.4], [gw * 0.45, 0.52], [gw * 0.75, 0.3]];
  s += shapeFlat(F, fl.map(([x, y]) => [x, y, 0.1]), 'f m-flame');
  return s;
}

function shapeFlat(F, pts, cls) {
  return path(smoothD(pts.map((p) => F.P(...p)), true), cls);
}

export const ROOM_X = { XL, XR, ZF };
