// Black stained oak furniture (the first office's bookcase family): procedural oak texture, materials and helpers
// shared by the bookcase with a cabinet (regal.js) and the secretary (sekretarzyk.js). Ported from gabinet-3d.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CM, joint, fitUV } from './common.js';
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
export function mats() {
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
export function box(parent, w, h, d, x, y, z, mat, { r = 0, along = 'v' } = {}) {
  const rr = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  const geo = rr > 0 ? new RoundedBoxGeometry(w * CM, h * CM, d * CM, 3, rr * CM) : new THREE.BoxGeometry(w * CM, h * CM, d * CM);
  fitUV(geo, w * CM, h * CM, d * CM, along);
  const m = new THREE.Mesh(geo, mat); m.position.set(x * CM, y * CM, z * CM); parent.add(m); return m;
}
export function rod(parent, len, r, x, y, z, axis, mat) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * CM, r * CM, len * CM, 18), mat);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  m.position.set(x * CM, y * CM, z * CM); parent.add(m); return m;
}
// bronze bail pull on a shell-shaped back plate; front face of the part at z
export function shellPull(parent, x, y, z, len, vertical, mat) {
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
export function escutcheon(parent, x, y, z, m, round = false) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry((round ? 1.5 : 0.9) * CM, (round ? 1.5 : 0.9) * CM, 0.25 * CM, 24), m.bronze);
  p.rotation.x = Math.PI / 2; if (!round) p.scale.set(0.75, 1, 1.35); p.position.set(x * CM, y * CM, (z + 0.12) * CM); parent.add(p);
  if (round) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5 * CM, 0.18 * CM, 6, 28), m.bronze); ring.position.set(x * CM, y * CM, (z + 0.25) * CM); parent.add(ring); }
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.22 * CM, 0.9 * CM, 0.1 * CM), m.keyhole); h.position.set(x * CM, (y - 0.1) * CM, (z + 0.28) * CM); parent.add(h);
  const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * CM, 0.22 * CM, 0.1 * CM, 10), m.keyhole); hc.rotation.x = Math.PI / 2; hc.position.set(x * CM, (y + 0.35) * CM, (z + 0.28) * CM); parent.add(hc);
}
// rounded moulded frame around a rectangle: centre (x, y), outer w × h, moulding b, thickness t, front face at z
export function frame(parent, x, y, w, h, b, t, z, mat, r) {
  box(parent, b, h, t, x - w / 2 + b / 2, y, z, mat, { r });
  box(parent, b, h, t, x + w / 2 - b / 2, y, z, mat, { r });
  box(parent, w - 2 * b + 0.2, b, t, x, y + h / 2 - b / 2, z, mat, { r, along: 'u' });
  box(parent, w - 2 * b + 0.2, b, t, x, y - h / 2 + b / 2, z, mat, { r, along: 'u' });
}
// drawer: front + box behind it, sliding out along +z
export function drawer(parent, key, x, y0, w, h, depth, zf, max, m, pull) {
  const j = joint(parent, 0, 0, 0, { key, slide: true, max });
  box(j, w, h, 2, x, y0 + h / 2, zf - 1, m.wood, { r: 0.4, along: 'u' });
  const bh = h - 3, by = y0 + 1.2, z1 = zf - 2, z0 = zf - depth;
  for (const s of [-1, 1]) box(j, 1, bh, depth - 2, x + s * (w / 2 - 1.5), by + bh / 2, (z0 + z1) / 2, m.inner);
  box(j, w - 2, bh, 1, x, by + bh / 2, z0 + 0.5, m.inner);
  box(j, w - 2, 0.8, depth - 2, x, by + 0.4, (z0 + z1) / 2, m.inner);
  if (pull) pull(j);
  return j;
}

// Bail pull (arched handle) — vertical or horizontal; door front face at z
export function bailPull(parent, x, y, z, len, vertical, mat) {
  const g = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -len / 2 * CM, 0.6 * CM), new THREE.Vector3(0, 0, 2.6 * CM), new THREE.Vector3(0, len / 2 * CM, 0.6 * CM));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.38 * CM, 8), mat);
  tube.castShadow = true; g.add(tube);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * CM, 0.7 * CM, 0.8 * CM, 12), mat);
    post.rotation.x = Math.PI / 2; post.position.set(0, s * len / 2 * CM, 0.4 * CM); g.add(post);
  }
  if (!vertical) g.rotation.z = Math.PI / 2;
  g.position.set(x * CM, y * CM, z * CM);
  parent.add(g); return g;
}

// Two sliding glass panes (runners in two tracks), slightly overlapping in the middle.
// The back one slides right, the front one left — { slide: 'x', dir, max (cm) }. xL/xR — inner faces of the sides, z — front track.
const glassEdge = keep(new THREE.MeshStandardMaterial({ color: 0x7fa39a, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }));
const glassGrip = keep(new THREE.MeshStandardMaterial({ color: 0xe8eceb, roughness: 0.7, transparent: true, opacity: 0.32, depthWrite: false })); // frosted routed groove
const slideGlass = keep(new THREE.MeshPhysicalMaterial({ color: 0xf2f7f5, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.07, envMapIntensity: 0.7, side: THREE.DoubleSide, depthWrite: false })); // clear, with a slight reflection
export function slidingGlass(parent, xL, xR, y0, y1, z, m, { ov = 4, t = 0.4, gap = 1.3, keys = ['szyba-lewa', 'szyba-prawa'] } = {}) {
  const span = xR - xL - 0.4, pw = (span + ov) / 2, ph = y1 - y0, cy = (y0 + y1) / 2, max = Math.floor(span - pw);
  for (const s of [-1, 1]) {
    const cx = s < 0 ? xL + 0.2 + pw / 2 : xR - 0.2 - pw / 2;
    const j = joint(parent, cx, cy, s < 0 ? z - gap : z, { key: keys[s < 0 ? 0 : 1], slide: 'x', dir: -s, max });
    const pane = new THREE.Mesh(new THREE.BoxGeometry(pw * CM, ph * CM, t * CM), slideGlass);
    pane.renderOrder = 1; j.add(pane);
    // ground edges (greenish in cross-section)
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.12 * CM, ph * CM, t * CM), glassEdge); e.position.x = sx * (pw / 2 - 0.06) * CM; j.add(e); }
    for (const sy of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(pw * CM, 0.12 * CM, t * CM), glassEdge); e.position.y = sy * (ph / 2 - 0.06) * CM; j.add(e); }
    // routed 5 × 1 cm finger notch (no handle) — matte groove near the outer edge
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.5 * CM, 4 * CM, 6, 16), glassGrip);
    grip.scale.z = 0.35; // shallow: about 0.35 cm into the glass
    grip.position.set(s * (pw / 2 - 3.5) * CM, 0, (t / 2) * CM); j.add(grip);
  }
}
