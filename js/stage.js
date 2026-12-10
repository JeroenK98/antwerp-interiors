// Renders a composed room into an SVG element and animates the changes between states.

import { composeRoom } from './compose.js';
import { W, H } from './geom.js';

export const DEFS = `
<defs>
  <pattern id="h1" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#26221D" stroke-width=".55" opacity=".38"/></pattern>
  <pattern id="h2" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="3.6" stroke="#26221D" stroke-width=".6" opacity=".5"/></pattern>
  <pattern id="h3" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="3.4" stroke="#26221D" stroke-width=".7" opacity=".55"/><line x1="0" y1="1.7" x2="3.4" y2="1.7" stroke="#26221D" stroke-width=".5" opacity=".4"/></pattern>
  <pattern id="h-shadow" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="3" stroke="#26221D" stroke-width=".7" opacity=".42"/></pattern>
  <pattern id="p-paper1" width="34" height="40" patternUnits="userSpaceOnUse"><rect width="34" height="40" fill="#e9e0cc"/><path d="M17 8c-3 4 3 6 0 10M17 18c-4-2-5 1-6 3M17 18c4-2 5 1 6 3" fill="none" stroke="#a79474" stroke-width=".7" opacity=".55"/><circle cx="0" cy="30" r="1.4" fill="#a79474" opacity=".45"/><circle cx="34" cy="30" r="1.4" fill="#a79474" opacity=".45"/></pattern>
  <pattern id="p-paper2" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#e3d8bf"/><line x1="0" y1="0" x2="0" y2="28" stroke="#b4a07a" stroke-width="2.2" opacity=".35"/><line x1="14" y1="0" x2="14" y2="28" stroke="#b4a07a" stroke-width=".6" opacity=".5"/><path d="M7 9l2 3-2 3-2-3z" fill="#9b8762" opacity=".5"/><path d="M21 23l2 3-2 3-2-3z" fill="#9b8762" opacity=".5"/></pattern>
  <pattern id="p-paper3" width="44" height="56" patternUnits="userSpaceOnUse"><rect width="44" height="56" fill="#d8c8a7"/><path d="M22 4c8 6 8 14 0 22c-8-8-8-16 0-22zM22 26c6 6 4 14 0 26c-4-12-6-20 0-26zM0 30c8 6 8 14 0 22M44 30c-8 6-8 14 0 22" fill="none" stroke="#9c8357" stroke-width=".8" opacity=".55"/><circle cx="22" cy="15" r="2" fill="#9c8357" opacity=".4"/></pattern>
  <pattern id="p-chintz" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#e6dcc4"/><circle cx="6" cy="6" r="2.6" fill="#b47d6d" opacity=".7"/><circle cx="17" cy="16" r="2.2" fill="#7f8f6a" opacity=".6"/><path d="M6 8c2 3 5 4 8 4" stroke="#7f8f6a" fill="none" stroke-width=".7"/></pattern>
  <pattern id="p-check" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#e9e1cf"/><rect width="6" height="12" fill="#a9b2b5" opacity=".35"/><rect width="12" height="6" fill="#a9b2b5" opacity=".35"/></pattern>
  <pattern id="p-damask" width="26" height="34" patternUnits="userSpaceOnUse"><rect width="26" height="34" fill="#a3584d"/><path d="M13 3c6 5 6 11 0 16c-6-5-6-11 0-16zM13 19c4 4 3 9 0 13c-3-4-4-9 0-13z" fill="#8a4239" opacity=".8"/></pattern>
  <pattern id="p-tablecarpet" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#7f5547"/><path d="M8 2l6 6-6 6-6-6z" fill="none" stroke="#c9a77a" stroke-width=".8" opacity=".7"/><circle cx="8" cy="8" r="1.4" fill="#556348"/></pattern>
  <pattern id="p-carpet" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#9a6a57"/><path d="M10 3l7 7-7 7-7-7z" fill="#7d4f41" opacity=".8"/><circle cx="10" cy="10" r="2" fill="#c7a47b" opacity=".8"/></pattern>
  <pattern id="p-carpet2" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#7b7657"/><path d="M12 3c5 3 6 9 0 18c-6-9-5-15 0-18z" fill="#5d5a40" opacity=".8"/><circle cx="12" cy="12" r="1.8" fill="#b9946a"/></pattern>
  <pattern id="p-needle" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#6b7a5c"/><path d="M0 8L8 0" stroke="#b58a6c" stroke-width="1"/></pattern>
  <pattern id="p-cane" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#d9c48d"/><path d="M0 0L5 5M5 0L0 5M2.5 0V5" stroke="#9c864f" stroke-width=".45"/></pattern>
  <pattern id="p-lace" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="rgba(250,248,240,.78)"/><circle cx="5" cy="5" r="2.2" fill="none" stroke="#9e978a" stroke-width=".5"/><circle cx="0" cy="0" r="1" fill="#9e978a" opacity=".6"/></pattern>
  <linearGradient id="g-window" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ece9"/><stop offset=".7" stop-color="#f4f2ea"/><stop offset="1" stop-color="#ece7da"/></linearGradient>
  <linearGradient id="g-mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c7cdca"/><stop offset=".5" stop-color="#e3e6e1"/><stop offset="1" stop-color="#b8bdb9"/></linearGradient>
  <filter id="dim1"><feColorMatrix type="matrix" values=".9 0 0 0 0  0 .9 0 0 0  0 0 .9 0 0  0 0 0 1 0"/></filter>
  <filter id="dim2"><feColorMatrix type="matrix" values=".97 0 0 0 0  0 .97 0 0 0  0 0 .97 0 0  0 0 0 1 0"/></filter>
  <filter id="paper-grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feColorMatrix type="saturate" values="0" in="n" result="g"/><feComponentTransfer in="g" result="t"><feFuncA type="table" tableValues="0 .08"/></feComponentTransfer><feComposite in="t" in2="SourceGraphic" operator="in"/></filter>
</defs>`;

// Groups multiple fragments of the same object (e.g. six chairs) so they light up together.
function groupItems(items) {
  const byId = new Map();
  for (const it of items) {
    if (it.id.startsWith('_')) continue;
    if (!byId.has(it.id)) byId.set(it.id, []);
    byId.get(it.id).push(it);
  }
  return byId;
}

export class Stage {
  constructor(svg, data, { labels = {}, onSelect = () => {}, onHover = () => {}, interactive = true } = {}) {
    this.svg = svg;
    this.data = data;
    this.labels = labels;
    this.onSelect = onSelect;
    this.onHover = onHover;
    this.interactive = interactive;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = DEFS + '<g class="l-shell static"></g><g class="l-floor"></g><g class="l-objects"></g>';
    this.layers = { shell: svg.querySelector('.l-shell'), floor: svg.querySelector('.l-floor'), objects: svg.querySelector('.l-objects') };
    this.current = new Map(); // key → element
    this.selected = null;
    if (interactive) this.bind();
  }

  bind() {
    const find = (e) => e.target.closest?.('.obj');
    this.svg.addEventListener('click', (e) => { const g = find(e); if (g) this.onSelect(g.dataset.id); });
    this.svg.addEventListener('keydown', (e) => {
      const g = find(e);
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.onSelect(g.dataset.id); }
    });
    this.svg.addEventListener('pointerover', (e) => { const g = find(e); this.onHover(g ? g.dataset.id : null); });
    this.svg.addEventListener('pointerleave', () => this.onHover(null));
    this.svg.addEventListener('focusin', (e) => { const g = find(e); if (g) this.onHover(g.dataset.id); });
  }

  render(year, cluster, threshold, opts = {}) {
    const room = composeRoom(this.data, year, cluster, threshold, opts);
    this.room = room;
    const shellKey = `${year}-${cluster}-${room.shell.length}`;
    if (this.shellKey !== shellKey) {
      const old = this.layers.shell;
      old.innerHTML = room.shell;
      this.shellKey = shellKey;
    }
    // objects: floor textiles, window, then furniture in depth order
    const next = new Map();
    const order = [];
    const push = (key, id, svg, layer) => {
      next.set(key, { id, svg, layer });
      order.push(key);
    };
    for (const f of room.floor) push(`floor:${f.id}:${hash(f.svg)}`, f.id, f.svg, 'floor');
    if (room.window) push(`win:${hash(room.window.svg)}`, room.window.id, room.window.svg, 'objects');
    if (room.portiere) push(`port:${hash(room.portiere.svg)}`, room.portiere.id, room.portiere.svg, 'objects');
    // contiguous runs of the same object id are grouped into one element
    let run = null;
    const runs = [];
    for (const it of room.items) {
      if (run && run.id === it.id) run.svg += it.svg;
      else { run = { id: it.id, svg: it.svg, z: it.z }; runs.push(run); }
    }
    runs.forEach((r, i) => push(`obj:${r.id}:${hash(r.svg)}`, r.id, r.svg, 'objects'));

    // remove what is gone, add what is new, keep the rest in order
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || opts.instant;
    for (const [key, el] of this.current) {
      if (!next.has(key)) {
        if (reduce) el.remove();
        else { el.classList.add('leaving'); setTimeout(() => el.remove(), 600); }
      }
    }
    const made = new Map();
    for (const key of order) {
      const n = next.get(key);
      let el = this.current.get(key);
      if (!el) {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        el.setAttribute('class', `obj${n.id.startsWith('_') ? ' static' : ''}`);
        el.dataset.id = n.id;
        if (!n.id.startsWith('_') && this.interactive) {
          el.setAttribute('tabindex', '0');
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', this.labels[n.id] || n.id);
        } else if (n.id.startsWith('_')) {
          el.setAttribute('aria-hidden', 'true');
        }
        el.innerHTML = n.svg;
        if (!reduce) { el.classList.add('entering'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('entering'))); }
      }
      this.layers[n.layer].appendChild(el); // re-appending keeps the painter's order
      made.set(key, el);
    }
    this.current = made;
    this.highlight(this.selected);
    return room;
  }

  highlight(id, cls = 'is-selected') {
    if (cls === 'is-selected') this.selected = id;
    this.svg.querySelectorAll(`.obj.${cls}`).forEach((g) => g.classList.remove(cls));
    if (id) this.svg.querySelectorAll(`.obj[data-id="${id}"]`).forEach((g) => g.classList.add(cls));
  }
}

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i += 7) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + s.length.toString(36);
}
