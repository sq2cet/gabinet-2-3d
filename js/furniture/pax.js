// IKEA PAX wardrobe, the same as in the bedroom (sypialnia-3d, szafki.js), here in brown (owner: brown, in colours IKEA
// offers, normal doors instead of mirrors). IKEA has no brown PAX frame; its own brown combination is PAX / BJÖRNESKOGEN:
// a dark grey frame (505.092.27) with BJÖRNESKOGEN walnut-veneer doors 50 × 229 (505.966.39, solid-wood edges) — the
// default here. Also offered: TONSTAD doors, brown-stained oak veneer (305.102.55), and a white frame; FARDAL and mirror
// doors stay as in the bedroom. Doors without handles (sold separately), as in the bedroom.
import * as THREE from 'three';
import { CM, box, joint, shadows } from './common.js';
import { keep, rng } from '../textures.js';

// veneer: one texture tile = 50 × 50 cm (common.js TILE), grain along v (vertical on the doors)
const VENEER = {
  orzech: { base: [92, 62, 43], dark: [58, 38, 26], light: [124, 86, 58], pores: 0.2, seed: 5 },
  dab: { base: [112, 78, 50], dark: [74, 50, 32], light: [140, 102, 68], pores: 0.6, seed: 9 },
};
const vCache = {};
function veneerMap(id) {
  if (vCache[id]) return vCache[id];
  const c = VENEER[id], N = 512, R = rng(c.seed), cv = document.createElement('canvas'); cv.width = cv.height = N;
  const x = cv.getContext('2d'), im = x.createImageData(N, N);
  // grain: a sum of sines across u with a slow wobble along v, plus fine streaks and pores
  const waves = Array.from({ length: 7 }, () => ({ f: 2 + R() * 14, p: R() * 6.28, a: 0.3 + R() * 0.7, w: 1 + R() * 3 }));
  const streak = Float32Array.from({ length: N }, () => R() - 0.5);
  for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) {
    const u = xx / N, v = y / N; let g = 0;
    for (const w of waves) g += w.a * Math.sin(6.283 * (w.f * u + 0.04 * Math.sin(6.283 * w.w * v + w.p)) + w.p);
    g = g / 3 + streak[xx] * 0.6;
    const pore = R() < 0.012 * c.pores ? -0.8 : 0;
    const t = Math.max(-1, Math.min(1, g + pore)), col = t < 0 ? c.dark : c.light, k = Math.abs(t) * 0.8;
    const i = (y * N + xx) * 4;
    for (let ch = 0; ch < 3; ch++) im.data[i + ch] = c.base[ch] + (col[ch] - c.base[ch]) * k;
    im.data[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (vCache[id] = keep(t));
}
const PX = { W: 100, D: 37, H: 236, T: 1.8, fd: 2, plinth: 5 };
const FRAME = { ciemnoszary: 0x4b4c4e, bialy: 0xf4f4f1 };
const PM = {};
function paxMats(korpus) {
  if (PM[korpus]) return PM[korpus];
  const m = {
    frame: new THREE.MeshStandardMaterial({ color: FRAME[korpus] ?? FRAME.ciemnoszary, roughness: 0.6 }),
    gloss: new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xe6ecec, roughness: 0.02, metalness: 1 }),
    rail: new THREE.MeshStandardMaterial({ color: 0xbfc1c2, roughness: 0.3, metalness: 0.9 }),
    orzech: new THREE.MeshStandardMaterial({ map: veneerMap('orzech'), roughness: 0.55 }),
    dab: new THREE.MeshStandardMaterial({ map: veneerMap('dab'), roughness: 0.6 }),
  };
  for (const x of Object.values(m)) keep(x);
  return (PM[korpus] = m);
}
export const pax = {
  id: 'pax-100', name: 'Szafa IKEA PAX 100 × 37 × 236, 2 drzwi', cutouts: true, // may stand in front of a socket
  dims: { w: PX.W, d: PX.D, h: PX.H },
  variants: [
    { key: 'drzwi', label: 'Drzwi', def: 'bjorneskogen', opts: [['bjorneskogen', 'BJÖRNESKOGEN okleina orzechowa'], ['tonstad', 'TONSTAD brązowy dąb'], ['fardal', 'FARDAL połysk, biały'], ['lustro', 'Lustrzane']] },
    { key: 'korpus', label: 'Korpus', def: 'ciemnoszary', opts: [['ciemnoszary', 'Ciemnoszary'], ['bialy', 'Biały']] },
  ],
  actions: [
    { key: 'lewe', label: 'Lewe drzwi', on: 'Otwórz', off: 'Zamknij' },
    { key: 'prawe', label: 'Prawe drzwi', on: 'Otwórz', off: 'Zamknij' },
  ],
  collide: [{ x: 0, z: 0, w: PX.W, d: PX.D, y0: 0, y1: PX.H }],
  build({ drzwi = 'bjorneskogen', korpus = 'ciemnoszary' } = {}) {
    const m = paxMats(korpus), g = new THREE.Group(), { W, D, H, T, fd, plinth } = PX, cd = D - fd, z0 = -D / 2, zc = z0 + cd / 2;
    // frame: sides, top, bottom on a recessed plinth, back
    for (const s of [-1, 1]) box(g, T, H, cd, s * (W / 2 - T / 2), H / 2, zc, m.frame);
    box(g, W - 2 * T, T, cd, 0, H - T / 2, zc, m.frame); box(g, W - 2 * T, T, cd, 0, plinth + T / 2, zc, m.frame);
    box(g, W - 2 * T, plinth, T, 0, plinth / 2, z0 + cd - 3, m.frame);
    box(g, W - 2 * T, H - plinth - 2 * T, 0.4, 0, (H + plinth) / 2, z0 + 0.2, m.frame);
    // inside: hat shelf and clothes rail
    box(g, W - 2 * T, T, cd - 2, 0, 196, zc, m.frame);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.2 * CM, 1.2 * CM, (W - 2 * T) * CM, 16), m.rail);
    rod.rotation.z = Math.PI / 2; rod.position.set(0, 188 * CM, zc * CM); g.add(rod);
    // doors (overlay, 0.3 cm gap in the middle), 229 high from the bottom of the frame base
    const dw = (W - 0.3) / 2, dh = 229, dy = (H - dh) / 2 + 1.5, front = z0 + cd;
    [['lewe', -W / 2, 1], ['prawe', W / 2, -1]].forEach(([key, hx, dir]) => {
      // pivot on the door's front outer edge (the cup hinges throw the door forward): opening, the leaf's back edge moves
      // inwards and does not swing into the neighbouring wardrobe or the wall
      const j = joint(g, hx, 0, front + fd, { key, dir, s: 1, max: 110 });
      // mirror doors: a 0.4 cm glass pane on a thinner door board, both behind the pivot plane
      const mi = drzwi === 'lustro', bt = mi ? fd - 0.4 : fd;
      const face = mi ? m.frame : drzwi === 'bjorneskogen' ? m.orzech : drzwi === 'tonstad' ? m.dab : m.gloss;
      const mesh = box(j, dw, dh, bt, dir * dw / 2, dy + dh / 2, -fd + bt / 2, face, { r: 0.2 });
      if (mi) box(j, dw - 0.4, dh - 0.4, 0.4, dir * dw / 2, dy + dh / 2, -0.2, m.mirror);
      mesh.castShadow = true;
    });
    return shadows(g);
  },
};
