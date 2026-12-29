// Secretary bookcase (sekretarzyk) — oak stained black, the same family as the bookcase with a cabinet in the first
// office (black oak, rounded mouldings, bronze bail pulls with shell back plates, keyhole escutcheons).
// Owner's photos (closed / open). No dimensions given: the size is estimated from the photos — book spines in the niche
// (~23 cm) for the scale, the converging verticals corrected — 115 × 45 × 196 cm (W × D × H); depth assumed.
// Heights from the floor: feet 13, base moulding to 18.5, two doors 18.5…68, rail, fall front 72…126.5, two drawers
// 128…142, rounded ledge 142…147, open niche with one shelf (~170), crown 192…196.
// The fall front is a 14 cm deep box (open photo): its outer face, a writing board on the inside and letter trays with
// curved finger cut-outs between them (right part; the left part open). It pivots on its outer bottom edge and lies on
// the rail when open, so the writing surface is ~86 cm high, level with the compartment floor behind it. Two slanted
// supports hold it: the lower parts of the sides' rounded front edges (closed photo: split at ~78 cm) swing out from
// their foot pivots as the box comes down.
// Behind the fall front: a pigeonhole rack (left), two small drawers (middle) and a small cupboard with a lock (right).
// Everything opens: doors, drawers, the fall front (down to horizontal), the small drawers and the cupboard door.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CM, joint, shadows, fitUV } from './common.js';
import { keep, rng } from '../textures.js';

// ---------- black stained oak (procedural, seamless; ported from the first office) ----------
function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(cv, srgb = true) {
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 2D value noise, periodic with (px, py) in grid units
function makeNoise(seed) {
  const R = rng(seed), vals = new Float32Array(256), perm = new Uint8Array(512);
  for (let i = 0; i < 256; i++) { vals[i] = R(); perm[i] = i; }
  for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const h = (i, j) => vals[perm[perm[i & 255] + (j & 255)]];
  return (x, y, px = 0, py = 0) => {
    let xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    let x1 = xi + 1, y1 = yi + 1;
    if (px) { xi = ((xi % px) + px) % px; x1 = ((x1 % px) + px) % px; }
    if (py) { yi = ((yi % py) + py) % py; y1 = ((y1 % py) + py) % py; }
    const a = h(xi, yi), b = h(x1, yi), c = h(xi, y1), d = h(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
const fbm = (n, x, y, oct = 4, px = 0, py = 0) => {
  let s = 0, a = 0.5, f = 1, t = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f, px * f, py * f); t += a; a *= 0.5; f *= 2; }
  return s / t;
};
let oak = null;
function blackOak() {
  if (oak) return oak;
  const px = 1024, n = makeNoise(42), n2 = makeNoise(43), n3 = makeNoise(44);
  const cC = canvas(px), cB = canvas(px), cR = canvas(px);
  const iC = cC.getContext('2d').createImageData(px, px), iB = cB.getContext('2d').createImageData(px, px), iR = cR.getContext('2d').createImageData(px, px);
  const K = 34; // rings per tile (integer = seamless)
  for (let y = 0; y < px; y++) {
    const v = y / px;
    for (let x = 0; x < px; x++) {
      const u = x / px;
      const warp = fbm(n, u * 4, v * 2, 4, 4, 2) * 2.2 + fbm(n3, u * 2, v * 1, 2, 2, 1) * 1.5;
      const r = u * K + warp * 3.2, f = r - Math.floor(r);
      const late = sstep(0.55, 0.85, f) * (1 - sstep(0.92, 1, f));
      const fiber = n2(u * 90, v * 6, 90, 6) - 0.5;
      const pore = Math.max(0, n2(u * 420 + 7, v * 44 + 3, 420, 44) - 0.84) * 6.25; // fine pore streaks
      const ray = Math.max(0, n3(u * 30, v * 120, 30, 120) - 0.9) * 10;         // medullary rays
      const patch = fbm(n3, u * 3, v * 3, 3, 3, 3);
      const l = 14 + late * -5 + fiber * 5 + patch * 6 + pore * 16 + ray * 5, i = (y * px + x) * 4;
      iC.data[i] = l * 1.18; iC.data[i + 1] = l * 0.98; iC.data[i + 2] = l * 0.82; iC.data[i + 3] = 255;
      const b = 0.62 - pore * 0.5 - late * 0.1 + fiber * 0.12 + ray * 0.08;
      iB.data[i] = iB.data[i + 1] = iB.data[i + 2] = Math.max(0, Math.min(1, b)) * 255; iB.data[i + 3] = 255;
      const rr = 0.8 + pore * 0.2 + late * 0.04 + (patch - 0.5) * 0.08; // matte (stain without lacquer)
      iR.data[i] = iR.data[i + 1] = iR.data[i + 2] = Math.max(0, Math.min(1, rr)) * 255; iR.data[i + 3] = 255;
    }
  }
  cC.getContext('2d').putImageData(iC, 0, 0); cB.getContext('2d').putImageData(iB, 0, 0); cR.getContext('2d').putImageData(iR, 0, 0);
  return (oak = { map: keep(tex(cC)), bump: keep(tex(cB, false)), rough: keep(tex(cR, false)) });
}
let M = null;
function mats() {
  if (M) return M;
  const o = blackOak();
  M = {
    wood: new THREE.MeshStandardMaterial({ map: o.map, bumpMap: o.bump, bumpScale: 1.0, roughnessMap: o.rough, roughness: 1, metalness: 0, envMapIntensity: 0.55 }),
    worn: new THREE.MeshStandardMaterial({ map: o.map, bumpMap: o.bump, bumpScale: 1.0, roughnessMap: o.rough, roughness: 1, color: 0xe0b48a, envMapIntensity: 0.55 }), // rubbed edges
    inner: new THREE.MeshStandardMaterial({ color: 0x14110e, roughness: 0.8 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8a7350, roughness: 0.4, metalness: 1 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: 0.32, metalness: 1 }),
    keyhole: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 }),
  };
  for (const m of Object.values(M)) keep(m);
  return M;
}

// ---------- helpers (cm) ----------
function box(parent, w, h, d, x, y, z, mat, { r = 0, along = 'v' } = {}) {
  const rr = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  const geo = rr > 0 ? new RoundedBoxGeometry(w * CM, h * CM, d * CM, 3, rr * CM) : new THREE.BoxGeometry(w * CM, h * CM, d * CM);
  fitUV(geo, w * CM, h * CM, d * CM, along);
  const m = new THREE.Mesh(geo, mat); m.position.set(x * CM, y * CM, z * CM); parent.add(m); return m;
}
function rod(parent, len, r, x, y, z, axis, mat) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * CM, r * CM, len * CM, 18), mat);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  m.position.set(x * CM, y * CM, z * CM); parent.add(m); return m;
}
// bronze bail pull on a shell-shaped back plate; front face of the part at z
function shellPull(parent, x, y, z, len, vertical, mat) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.SphereGeometry(1 * CM, 20, 10), mat);
  plate.scale.set(len * 0.62, 1.15, 0.25); plate.position.z = 0.2 * CM; g.add(plate);
  for (const s of [-1, 1]) { // scrolled ends
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.75 * CM, 12, 8), mat); e.scale.set(0.8, 1.4, 0.45); e.position.set(s * len * 0.6 * CM, 0, 0.3 * CM); g.add(e);
  }
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-len / 2 * CM, 0, 0.7 * CM), new THREE.Vector3(0, -0.4 * CM, 2.8 * CM), new THREE.Vector3(len / 2 * CM, 0, 0.7 * CM));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.4 * CM, 8), mat));
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * CM, 0.65 * CM, 0.8 * CM, 12), mat); post.rotation.x = Math.PI / 2; post.position.set(s * len / 2 * CM, 0, 0.45 * CM); g.add(post);
  }
  if (vertical) g.rotation.z = Math.PI / 2;
  g.position.set(x * CM, y * CM, z * CM); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); parent.add(g); return g;
}
// keyhole escutcheon; round = the larger round plate with a ring (fall front)
function escutcheon(parent, x, y, z, m, round = false) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry((round ? 1.5 : 0.9) * CM, (round ? 1.5 : 0.9) * CM, 0.25 * CM, 24), m.bronze);
  p.rotation.x = Math.PI / 2; if (!round) p.scale.set(0.75, 1, 1.35); p.position.set(x * CM, y * CM, (z + 0.12) * CM); parent.add(p);
  if (round) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5 * CM, 0.18 * CM, 6, 28), m.bronze); ring.position.set(x * CM, y * CM, (z + 0.25) * CM); parent.add(ring); }
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.22 * CM, 0.9 * CM, 0.1 * CM), m.keyhole); h.position.set(x * CM, (y - 0.1) * CM, (z + 0.28) * CM); parent.add(h);
  const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * CM, 0.22 * CM, 0.1 * CM, 10), m.keyhole); hc.rotation.x = Math.PI / 2; hc.position.set(x * CM, (y + 0.35) * CM, (z + 0.28) * CM); parent.add(hc);
}
// rounded moulded frame around a rectangle: centre (x, y), outer w × h, moulding b, thickness t, front face at z
function frame(parent, x, y, w, h, b, t, z, mat, r) {
  box(parent, b, h, t, x - w / 2 + b / 2, y, z, mat, { r });
  box(parent, b, h, t, x + w / 2 - b / 2, y, z, mat, { r });
  box(parent, w - 2 * b + 0.2, b, t, x, y + h / 2 - b / 2, z, mat, { r, along: 'u' });
  box(parent, w - 2 * b + 0.2, b, t, x, y - h / 2 + b / 2, z, mat, { r, along: 'u' });
}
// drawer: front + box behind it, sliding out along +z
function drawer(parent, key, x, y0, w, h, depth, zf, max, m, pull) {
  const j = joint(parent, 0, 0, 0, { key, slide: true, max });
  box(j, w, h, 2, x, y0 + h / 2, zf - 1, m.wood, { r: 0.4, along: 'u' });
  const bh = h - 3, by = y0 + 1.2, z1 = zf - 2, z0 = zf - depth;
  for (const s of [-1, 1]) box(j, 1, bh, depth - 2, x + s * (w / 2 - 1.5), by + bh / 2, (z0 + z1) / 2, m.inner);
  box(j, w - 2, bh, 1, x, by + bh / 2, z0 + 0.5, m.inner);
  box(j, w - 2, 0.8, depth - 2, x, by + 0.4, (z0 + z1) / 2, m.inner);
  if (pull) pull(j);
  return j;
}

const SK = { W: 115, D: 45, H: 196 };
export default {
  id: 'sekretarzyk',
  name: 'Sekretarzyk z biblioteczką (czarny dąb)',
  dims: { w: SK.W, d: SK.D, h: SK.H },
  actions: [
    { key: 'klapa', label: 'Klapa (blat do pisania)', on: 'Otwórz', off: 'Zamknij' },
    { key: 'lewe', label: 'Lewe drzwi', on: 'Otwórz', off: 'Zamknij' },
    { key: 'prawe', label: 'Prawe drzwi', on: 'Otwórz', off: 'Zamknij' },
    { key: 'szuflada-lewa', label: 'Lewa szuflada', on: 'Wysuń', off: 'Wsuń' },
    { key: 'szuflada-prawa', label: 'Prawa szuflada', on: 'Wysuń', off: 'Wsuń' },
  ],
  build() {
    const m = mats(), g = new THREE.Group(), { W, D, H } = SK, hw = W / 2, F = D / 2, S = 3.5;
    const foot = 13, base1 = 18.5, door1 = 68, flap0 = 72, flap1 = 126.5, BD = 14, wr = flap0 + BD, SUP = 78, drw0 = 128.2, drw1 = 142, ledge = 146.7, crown0 = 191.6;
    const xi0 = -hw + S, xi1 = hw - S, iw = xi1 - xi0; // inner faces of the sides

    // feet — square blocks under the corners, slightly set in
    for (const sx of [-1, 1]) box(g, 9, foot, D - 8, sx * (hw - 9), foot / 2, -1, m.wood, { r: 0.6 });
    // sides with rounded front edges, back, bottom
    for (const sx of [-1, 1]) {
      box(g, S, crown0 - foot, D, sx * (hw - S / 2), (crown0 + foot) / 2, 0, m.wood, { r: 1.2 });
      rod(g, crown0 - SUP, 1.9, sx * (hw - 1.9), (crown0 + SUP) / 2, F - 1.5, 'y', m.wood); // below SUP: the fall-front supports
    }
    box(g, iw, crown0 - foot, 0.8, 0, (crown0 + foot) / 2, -F + 0.4, m.inner);
    box(g, iw, 2.5, D - 1, 0, foot + 1.25, -0.5, m.wood);
    // base moulding (rounded band) above the feet, protruding
    box(g, W + 0.6, base1 - foot, D + 1, 0, (foot + base1) / 2, 0.5, m.wood, { r: 2.2, along: 'u' });
    // crown: rounded heavy moulding
    box(g, W + 1.2, H - crown0, D + 1.5, 0, (crown0 + H) / 2, 0.6, m.wood, { r: 2, along: 'u' });

    // ---- lower cupboard: two doors with vertical pulls and escutcheons by the meeting edges; one shelf inside
    box(g, iw, 1.8, D - 6, 0, 43, -2, m.wood, { r: 0.3, along: 'u' });
    const dy0 = base1 + 0.4, dy1 = door1 - 0.4, dw = (iw - 0.6) / 2 - 0.3, dh = dy1 - dy0, dyc = (dy0 + dy1) / 2, dz = F - 0.8;
    for (const s of [-1, 1]) {
      const hx = s * (iw / 2 - 0.3);
      const door = joint(g, hx, dyc, dz, { key: s < 0 ? 'lewe' : 'prawe', dir: -s, s: 1, max: 105 });
      box(door, dw, dh, 2, -s * dw / 2, 0, -1, m.wood, { r: 0.4 });
      escutcheon(door, -s * dw + s * 3.6, 41 - dyc, 0, m);
      shellPull(door, -s * dw + s * 7, 41 - dyc, 0, 5.5, true, m.bronze);
      for (const hy of [dy1 - 8, dy0 + 8]) box(g, 1.2, 5, 0.3, hx, hy, dz + 0.15, m.bronze); // hinge knuckles
    }
    // rail between the doors and the fall front, worn on the edge
    box(g, iw, flap0 - door1, D - 2, 0, (door1 + flap0) / 2, -1, m.wood, { r: 0.6, along: 'u' });
    rod(g, iw, 0.9, 0, flap0 - 0.9, F - 1.6, 'x', m.worn);

    // ---- writing compartment behind the fall front
    const zb = -F + 1, cz = zb + 12;
    box(g, iw, 1.6, F - 0.8 - BD + F - 1, 0, wr - 0.8, (-F + 1 + F - 0.8 - BD) / 2, m.wood); // compartment floor, level with the open writing board
    box(g, iw, BD, 1.6, 0, flap0 + BD / 2, F - 0.8 - BD - 0.8, m.wood); // its front, seen above the rail when the box is down
    // pigeonhole rack (left): two rows of slots
    const px0 = xi0 + 0.5, px1 = -6, pr = [94, 108.5, 123];
    for (const y of pr) box(g, px1 - px0, 0.8, 22, (px0 + px1) / 2, y, cz - 1, m.inner);
    for (let k = 0; k <= 7; k++) { const x = px0 + (px1 - px0) * k / 7; for (let r = 0; r < 2; r++) box(g, 0.6, pr[r + 1] - pr[r] - 0.8, 20, x, (pr[r] + pr[r + 1]) / 2, cz - 2, m.inner); }
    // two small drawers (middle) with brass knobs
    const sx0 = -5, sx1 = 22, sdw = sx1 - sx0;
    box(g, 0.8, 29, 24, sx0 - 0.4, 108.5, cz, m.inner); box(g, 0.8, 29, 24, sx1 + 0.4, 108.5, cz, m.inner); box(g, sdw, 0.8, 24, (sx0 + sx1) / 2, 94, cz, m.inner);
    [['szufladka-dolna', 94.5], ['szufladka-gorna', 108.7]].forEach(([key, y0]) => drawer(g, key, (sx0 + sx1) / 2, y0, sdw - 0.4, 13.6, 22, cz + 12, 18, m, j => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.9 * CM, 14, 10), m.brass); k.scale.z = 0.7; k.position.set((sx0 + sx1) / 2 * CM, (y0 + 6.8) * CM, (cz + 12.4) * CM); j.add(k);
    }));
    // small cupboard (right) with a door hinged on the right and a lock on its free edge
    const cx0 = sx1 + 1.2, cx1 = xi1 - 0.3, cdz = cz + 12.2;
    const cd = joint(g, cx1, (wr + flap1) / 2, cdz, { key: 'drzwiczki', dir: -1, s: 1, max: 100 });
    box(cd, cx1 - cx0, flap1 - wr - 1.2, 1.6, -(cx1 - cx0) / 2, 0, -0.8, m.wood, { r: 0.3 });
    escutcheon(cd, -(cx1 - cx0) + 2.2, 4, 0, m);

    // ---- fall front: a box pivoting on its outer bottom edge (closed: y flap0…flap1, z F − 0.8 − BD … F − 0.8);
    // local frame: y up the front, z from the writing board (−BD) to the outer face (0). Open (90°) it lies on the rail.
    const fh = flap1 - flap0 - 0.3, fw = iw - 0.6, ft = 2.2, tb = 1.8, pz = F - 0.8;
    const flap = new THREE.Group();
    const fj = joint(g, 0, flap0, pz, { key: 'klapa', slide: true, k: 1.6, max: 90, drive: v => {
      flap.rotation.x = v * Math.PI / 180;
      for (const s of supports) s.rotation.x = SUP_A * Math.min(1, v / 90);
    } });
    fj.add(flap);
    box(flap, fw, fh, ft, 0, fh / 2, -ft / 2, m.wood, { r: 0.4 });                    // outer face
    box(flap, fw, fh, tb, 0, fh / 2, -BD + tb / 2, m.wood, { r: 0.3 });               // writing board
    box(flap, fw - 6, 0.3, 0.2, 0, fh * 0.48, -BD - 0.05, m.inner);                   // joint of its two boards
    const inD = BD - ft - tb, inZ = -ft - inD / 2;
    for (const sx of [-1, 1]) box(flap, 1.6, fh, inD, sx * (fw / 2 - 0.8), fh / 2, inZ, m.wood);  // box sides
    box(flap, fw - 3.2, 1.6, inD, 0, 0.8, inZ, m.wood);                               // hinge end (the far end is open)
    // letter trays in the right part: two compartments, a tray in each with a curved finger cut-out at the open end
    const t0 = -fw / 2 + fw * 0.42, t1 = fw / 2 - 1.6, tw = (t1 - t0) / 2;
    for (const x of [t0, t0 + tw]) box(flap, 1.2, fh - 1.6, inD, x, fh / 2 + 0.8, inZ, m.inner);
    for (let k = 0; k < 2; k++) {
      const xc = t0 + tw * (k + 0.5);
      // tray board with a semicircular notch (r 4) in its open end
      const w2 = (tw - 1.4) / 2, th = fh - 6, sh = new THREE.Shape();
      sh.moveTo(-w2 * CM, 0); sh.lineTo(w2 * CM, 0); sh.lineTo(w2 * CM, th * CM); sh.lineTo(4 * CM, th * CM);
      sh.absarc(0, th * CM, 4 * CM, 0, Math.PI, true); sh.lineTo(-w2 * CM, th * CM); sh.closePath();
      const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.6 * CM, bevelEnabled: false }); tg.translate(0, 0, -0.3 * CM);
      const tray = new THREE.Mesh(tg, m.inner); tray.position.set(xc * CM, 1.6 * CM, inZ * CM); flap.add(tray);
    }
    for (const sx of [-1, 1]) shellPull(flap, sx * 25, fh - 5.5, 0, 5.5, false, m.bronze);
    escutcheon(flap, 0, fh - 4, 0, m, true);
    // slanted supports: the lower parts of the sides' rounded front edges, pivoting at their feet (base1); fully out they
    // touch the underside of the box on the rail (y flap0)
    const SUP_L = SUP - base1, SUP_A = Math.acos(Math.min(1, (flap0 - base1) / SUP_L));
    const supports = [-1, 1].map(sx => {
      const p = new THREE.Group(); p.position.set(sx * (hw - 1.9) * CM, (base1 - flap0) * CM, (F - 1.5 - pz) * CM); fj.add(p);
      rod(p, SUP_L, 1.9, 0, SUP_L / 2, 0, 'y', m.wood);
      return p;
    });

    // ---- two drawers under the ledge (stile between them)
    box(g, 2, drw1 - drw0, D - 3, 0, (drw0 + drw1) / 2, -1.5, m.wood);
    box(g, iw, drw0 - flap1, D - 2, 0, (flap1 + drw0) / 2, -1, m.wood);
    const dwW = iw / 2 - 1.4, dhh = drw1 - drw0 - 0.6;
    for (const s of [-1, 1]) {
      const x = s * (dwW / 2 + 1.1);
      drawer(g, s < 0 ? 'szuflada-lewa' : 'szuflada-prawa', x, drw0 + 0.3, dwW, dhh, D - 6, F - 0.8, 32, m, j => shellPull(j, x, drw0 + 0.3 + dhh / 2, F - 0.8, 6, false, m.bronze));
    }

    // ---- ledge (rounded, protruding) and the open niche with one shelf, framed by a rounded moulding
    box(g, W - 2 * S + 0.4, ledge - drw1, D + 1.4, 0, (drw1 + ledge) / 2, 0.7, m.wood, { r: 1.6, along: 'u' });
    rod(g, W - 2 * S, 1.5, 0, (drw1 + ledge) / 2, F + 1.2, 'x', m.worn);
    box(g, iw, 2, D - 5, 0, 169.5, -2.5, m.wood, { r: 0.4, along: 'u' });
    frame(g, 0, (ledge + crown0) / 2, W - 0.4, crown0 - ledge, 3.6, 2.6, F - 0.3, m.wood, 1.2);
    return shadows(g);
  },
};
