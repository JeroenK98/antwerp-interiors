// Perspective and drawing primitives for the engraved room plates.
//
// World coordinates are metres. X runs left→right with 0 at the centre of the room,
// Y is height above the floor, Z is the distance from the back wall towards the viewer.
// The camera looks straight at the back wall (one-point perspective), so the back wall
// and every plane parallel to it are drawn without distortion, as in a period interior
// painting or a theatre box.

export const W = 1600, H = 1000;           // SVG viewBox
export const VP = { x: 800, y: 470 };      // vanishing point (eye level)
export const PX = 160;                     // pixels per metre on the back wall
export const EYE = 250 / PX;               // eye height above the floor: 1.5625 m
export const DC = 8;                       // camera distance from the back wall (m)
export const ROOM = { w: 5, d: 4.3 };      // visible width and depth of the room (m)

export const k = (z) => DC / (DC - z);

export function project(x, y, z) {
  const s = k(z);
  return [VP.x + x * PX * s, VP.y + (EYE - y) * PX * s];
}

const f = (n) => Math.round(n * 10) / 10;
export const pt = (p) => `${f(p[0])},${f(p[1])}`;

// --------------------------------------------------------------- local frames
// An object is drawn in its own frame (origin on the floor, local x to its right,
// local z towards its front) and placed with a position and a rotation about Y.
export function frame(ox, oz, rot = 0, oy = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const w = (x, y, z) => [ox + x * c + z * s, oy + y, oz - x * s + z * c];
  const P = (x, y, z) => project(...w(x, y, z));
  return { w, P, ox, oz, rot };
}

// --------------------------------------------------------------- light and shade
const CAM = [0, EYE, DC];
const L = norm([0.75, 0.55, 0.45]);       // light from the window, on the right
function norm(v) { const l = Math.hypot(...v) || 1; return v.map((a) => a / l); }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

export function faceInfo(pts3) {
  const n = norm(cross(sub(pts3[1], pts3[0]), sub(pts3[2], pts3[0])));
  const c = pts3.reduce((a, p) => [a[0] + p[0] / pts3.length, a[1] + p[1] / pts3.length, a[2] + p[2] / pts3.length], [0, 0, 0]);
  const toCam = sub(CAM, c);
  return { n, c, visible: dot(n, toCam) > 1e-6, light: dot(n, L) };
}

// --------------------------------------------------------------- SVG output
export function path(d, cls = '', extra = '') {
  return `<path d="${d}"${cls ? ` class="${cls}"` : ''}${extra ? ' ' + extra : ''}/>`;
}

export function polyD(pts2, close = true) {
  return 'M' + pts2.map(pt).join('L') + (close ? 'Z' : '');
}

// Smooth curve through screen points (Catmull-Rom → cubic Bézier)
export function smoothD(p, close = false) {
  if (p.length < 3) return polyD(p, close);
  const pts = close ? [p[p.length - 1], ...p, p[0], p[1]] : [p[0], ...p, p[p.length - 1]];
  let d = `M${pt(pts[1])}`;
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d + (close ? 'Z' : '');
}

// Shade class from the face's orientation to the light
export function shadeOf(light) {
  if (light < -0.15) return 'sh3';
  if (light < 0.2) return 'sh2';
  if (light < 0.5) return 'sh1';
  return '';
}

// A filled, outlined face given world points. mat = material class (e.g. "m-mahog").
export function face(pts3, mat, opts = {}) {
  const info = faceInfo(pts3);
  if (!info.visible && !opts.both) return '';
  const d = polyD(pts3.map((p) => project(...p)));
  const sh = opts.noShade ? '' : shadeOf(opts.light ?? info.light);
  return path(d, `f ${mat}`) + (sh ? path(d, `hatch ${sh}`) : '');
}

// Axis-aligned box in a local frame. Returns faces sorted back to front.
export function box(F, x0, x1, y0, y1, z0, z1, mat, opts = {}) {
  const v = (x, y, z) => F.w(x, y, z);
  const faces = [
    [v(x0, y1, z1), v(x1, y1, z1), v(x1, y0, z1), v(x0, y0, z1)], // front
    [v(x1, y1, z0), v(x0, y1, z0), v(x0, y0, z0), v(x1, y0, z0)], // back
    [v(x0, y1, z0), v(x1, y1, z0), v(x1, y1, z1), v(x0, y1, z1)], // top
    [v(x0, y0, z1), v(x1, y0, z1), v(x1, y0, z0), v(x0, y0, z0)], // bottom
    [v(x0, y1, z0), v(x0, y1, z1), v(x0, y0, z1), v(x0, y0, z0)], // left
    [v(x1, y1, z1), v(x1, y1, z0), v(x1, y0, z0), v(x1, y0, z1)], // right
  ];
  const mats = opts.mats || {};
  const names = ['front', 'back', 'top', 'bottom', 'left', 'right'];
  return faces
    .map((p, i) => ({ p, i, depth: p.reduce((a, q) => a + q[2], 0) / 4 }))
    .sort((a, b) => a.depth - b.depth)
    .map(({ p, i }) => (opts.skip && opts.skip.includes(names[i]) ? '' : face(p, mats[names[i]] || mat, opts)))
    .join('');
}

// Line between world points
export function line(a, b, cls = 'ln') {
  return path(`M${pt(project(...a))}L${pt(project(...b))}`, cls);
}

// Polyline in a local frame
export function lineF(F, pts, cls = 'ln', close = false) {
  return path(polyD(pts.map((p) => F.P(...p)), close), cls);
}

export function curveF(F, pts, cls = 'ln', close = false) {
  return path(smoothD(pts.map((p) => F.P(...p)), close), cls);
}

// Filled smooth shape in a local frame
export function shapeF(F, pts, mat, close = true, shade = '') {
  const d = smoothD(pts.map((p) => F.P(...p)), close);
  return path(d, `f ${mat}`) + (shade ? path(d, `hatch ${shade}`) : '');
}

// Horizontal ellipse (circle in plan) at height y, centred on local (cx, cz)
export function ellipseF(F, cx, y, cz, rx, rz, n = 40) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push(F.P(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz));
  }
  return p;
}

// Vertical turned shape (vase, baluster leg, candlestick) as a silhouette in the
// plane facing the camera: profile = [[radius, height], ...] from bottom to top.
export function turned(F, cx, cz, profile, mat, y0 = 0, opts = {}) {
  // Silhouette facing the viewer: use the plane through (cx, cz) parallel to the back wall
  const [wx, , wz] = F.w(cx, 0, cz);
  const s = k(wz);
  const left = [], right = [];
  for (const [r, h] of profile) {
    left.push([VP.x + (wx - r) * PX * s, VP.y + (EYE - (y0 + h + F.w(0, 0, 0)[1])) * PX * s]);
    right.push([VP.x + (wx + r) * PX * s, VP.y + (EYE - (y0 + h + F.w(0, 0, 0)[1])) * PX * s]);
  }
  const outline = [...left, ...right.reverse()];
  const d = smoothD(outline, true);
  let out = path(d, `f ${mat}`);
  if (!opts.noShade) {
    // shade the left half (away from the window)
    const half = [...left, ...left.slice().reverse().map((p, i) => {
      const r = profile[profile.length - 1 - i][0];
      return [p[0] + r * PX * s * 0.85, p[1]];
    })];
    out += path(smoothD(half, true), 'hatch sh1');
  }
  return out;
}

// Frontal plane transform: draw in metres (Y up) on the plane z = const, parallel to the back wall.
export function frontal(z, x0 = 0, y0 = 0) {
  const s = k(z) * PX;
  return `matrix(${f(s)},0,0,${f(-s)},${f(VP.x + x0 * s)},${f(VP.y + (EYE - y0) * s)})`;
}

// Quad on a side wall (x = const) or back wall, given world corner points
export function quad(a, b, c, d, cls) {
  return path(polyD([a, b, c, d].map((p) => project(...p))), cls);
}

// Deterministic pseudo-random numbers, so a room always looks the same
export function rng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
