// IKEA KIVIK 1-seat sofa bed (armchair bed), Kelinge grey-turquoise (194.702.27): no armrests, wide-wale corduroy.
// IKEA's dimension drawing: width 90, depth 97, height 86, seat depth 60, seat height 43; unfolded 223 long overall,
// sleeping surface 197 × 90 from the backrest frame, foot end 28 high. Shape from the product photos: a wedge-shaped
// backrest frame (thick at the bottom, slim at the top) with a grey inner panel, a loose back cushion and a seat cushion
// with a piped edge on a base box on small black feet. Unfolded (photo): the cushions come off, the front part of the
// base pulls out on a metal frame and becomes the foot end; a two-part quilted mattress lies on the frame between the
// backrest and the foot end. Assumed: back cushion 20 thick, seat cushion 15, frame wedge 26 → 12 deep, feet 3.
// Joint 'lozko' (cm of pull-out, 0–126): the foot end slides out; the mattress frame stretches behind it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CM, joint, shadows } from './common.js';
import { rng, keep } from '../textures.js';

// Kelinge grey-turquoise corduroy (the fabric code is the first office's sofa, kanapa.js in gabinet-3d)
const KELINGE = { id: 'kelinge', base: [72, 112, 110], sheen: 0x9cc4c0, cord: true };
// ---------- fabric (from gabinet-3d kanapa.js) ----------
// 4 × 4 cm tile: corduroy — 4 wales running along v (varying along u); melange — speckled weave.
const texCache = new Map();
function fabricMaps(col) {
  if (texCache.has(col.id)) return texCache.get(col.id);
  const N = 256, R = rng(col.cord ? 11 : 23);
  const cMap = document.createElement('canvas'), cBump = document.createElement('canvas');
  cMap.width = cMap.height = cBump.width = cBump.height = N;
  const im = cMap.getContext('2d').createImageData(N, N), ib = cBump.getContext('2d').createImageData(N, N);
  // pile noise (shared by both maps), periodic within the tile
  const pile = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) pile[i] = R() - 0.5;
  const sm = new Float32Array(N * N); // slightly blurred — pile
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0; for (let k = -1; k <= 1; k++) s += pile[y * N + ((x + k + N) % N)] + pile[((y + k + N) % N) * N + x];
    sm[y * N + x] = s / 6 + pile[y * N + x] * 0.5;
  }
  // melange: specks of lighter/darker fibres stretched along the weave axis
  const fleck = new Float32Array(N * N);
  if (!col.cord) for (let n = 0; n < 900; n++) {
    const x0 = Math.floor(R() * N), y0 = Math.floor(R() * N), len = 2 + Math.floor(R() * 6), v = (R() - 0.5) * 2, hz = R() < 0.5;
    for (let k = 0; k < len; k++) { const x = (x0 + (hz ? k : 0)) % N, y = (y0 + (hz ? 0 : k)) % N; fleck[y * N + x] += v; }
  }
  const per = N / 4; // pixels per wale (1 cm)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    let h, shade;
    if (col.cord) {
      const s = (x % per) / per;                    // 0..1 across the wale
      const prof = Math.pow(Math.sin(Math.PI * s), 0.55); // rounded ridge, narrow groove
      h = prof * 0.85 + sm[i] * 0.25;
      shade = 0.74 + 0.30 * prof + sm[i] * 0.12;
    } else {
      const weave = ((x >> 1) + (y >> 1)) % 2 ? 0.04 : -0.04;
      h = 0.5 + sm[i] * 0.35 + weave + fleck[i] * 0.2;
      shade = 0.95 + sm[i] * 0.10 + weave * 0.6 + fleck[i] * 0.13;
    }
    for (let c = 0; c < 3; c++) im.data[i * 4 + c] = Math.max(0, Math.min(255, col.base[c] * shade));
    im.data[i * 4 + 3] = 255;
    const hb = Math.max(0, Math.min(255, h * 255)); ib.data[i * 4] = ib.data[i * 4 + 1] = ib.data[i * 4 + 2] = hb; ib.data[i * 4 + 3] = 255;
  }
  cMap.getContext('2d').putImageData(im, 0, 0); cBump.getContext('2d').putImageData(ib, 0, 0);
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.25, 0.25); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const out = { map: keep(mk(cMap, true)), bump: keep(mk(cBump, false)) }; // shared across rebuilds
  texCache.set(col.id, out); return out;
}
function fabricMat(col) {
  const t = fabricMaps(col);
  return new THREE.MeshPhysicalMaterial({
    map: t.map, bumpMap: t.bump, bumpScale: col.cord ? 1.4 : 0.8, roughness: 0.92, metalness: 0,
    sheen: col.cord ? 0.8 : 0.4, sheenColor: new THREE.Color(col.sheen), sheenRoughness: 0.5, envMapIntensity: 0.5,
  });
}

// UVs in cm, wale direction as in the photos:
//  'x' (seats, chaise, backrest, cushions): front/back vertical, top front-to-back, sides horizontal;
//  'z' (armrests): sides and top across the length, front vertical.
function ribUV(geo, mode) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / CM, y = p.getY(i) / CM, z = p.getZ(i) / CM;
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (mode === 'x') {
      if (ax > ay && ax > az) { u = y; v = z; } else { u = x; v = ay > az ? z : y; }
    } else if (mode === 'lid') { // flap built along +y (thickness in z): top front-to-back, sides horizontal
      if (ax > ay && ax > az) { u = z; v = y; } else { u = x; v = az > ay ? y : z; }
    } else {
      if (az > ax && az > ay) { u = x; v = y; } else { u = z; v = ay > ax ? x : y; }
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true; return geo;
}
// box with rounded edges, size and position (centre) in cm
function pad(parent, w, h, d, x, y, z, mat, r = 3, mode = 'x') {
  r = Math.min(r, w / 2 - 0.05, h / 2 - 0.05, d / 2 - 0.05);
  const m = new THREE.Mesh(ribUV(new RoundedBoxGeometry(w * CM, h * CM, d * CM, 3, r * CM), mode), mat);
  m.position.set(x * CM, y * CM, z * CM); parent.add(m); return m;
}
const flat = (parent, w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * CM, h * CM, d * CM), mat); m.position.set(x * CM, y * CM, z * CM); parent.add(m); return m; };

// ---------- dimensions (cm): origin at the floor in the middle, front towards +z ----------
const W = 90, D = 97, H = 86, SEAT = 43, FEET = 3, BACK = -D / 2, FRONT = D / 2;
const BED0 = BACK + 26;           // the sleeping surface starts at the backrest frame (223 − 197)
const CUSH = 15, TOP = 28;        // seat cushion on the foot block (its top = the foot end, 28)
const SEAT0 = FRONT - 60;         // front of the back cushion (seat depth 60)
const PULL = 223 - D;             // pull-out of the foot end (126)

function collide() {
  return [
    { x: 0, z: (BACK + BED0) / 2, w: W, d: BED0 - BACK, y0: 0, y1: H },   // backrest frame
    { x: 0, z: (BED0 + FRONT) / 2, w: W, d: FRONT - BED0, y0: 0, y1: SEAT }, // base, seat and back cushion foot
  ];
}

export default {
  id: 'kivik-1-rozkladana',
  name: 'Fotel rozkładany IKEA KIVIK (Kelinge szaroturkusowy)',
  dims: { w: W, d: D, h: H },
  collide,
  actions: [{ key: 'lozko', label: 'Funkcja spania', on: 'Rozłóż', off: 'Złóż' }],
  build() {
    const g = new THREE.Group(), fab = fabricMat(KELINGE);
    const grey = new THREE.MeshStandardMaterial({ color: 0x6f7173, roughness: 0.9 });
    const black = new THREE.MeshStandardMaterial({ color: 0x1b1b1c, roughness: 0.6 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x3a3b3d, metalness: 0.6, roughness: 0.45 });
    const quilt = new THREE.MeshStandardMaterial({ color: 0xe3e9f2, roughness: 0.85 });
    const seam = new THREE.MeshStandardMaterial({ color: 0xc9d1dd, roughness: 0.9 });

    // --- backrest frame: a wedge in side view, extruded across the width ---
    const prof = [[BACK, FEET], [BED0, FEET], [BED0, TOP], [BACK + 14, H - 2], [BACK + 12, H], [BACK, H]];
    const sh = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y)));
    const fg = new THREE.ExtrudeGeometry(sh, { depth: W - 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.8, bevelSegments: 2 });
    fg.translate(0, 0, -(W - 1) / 2); fg.rotateY(-Math.PI / 2); fg.scale(CM, CM, CM); // shape z → local z, depth → x
    const frame = new THREE.Mesh(ribUV(fg, 'x'), fab); g.add(frame);
    // grey panel on the sloping inner face (seen when the back cushion is off)
    const sl = Math.hypot(BACK + 14 - BED0, H - 2 - TOP), ang = Math.atan2(BACK + 14 - BED0, H - 2 - TOP);
    const pnl = new THREE.Mesh(new THREE.PlaneGeometry((W - 22) * CM, (sl - 14) * CM), grey);
    pnl.rotation.x = ang; // normal (0, −sin ang, cos ang): forward and up; 1 cm out — the bevel pads the face by 0.8
    pnl.position.set(0, ((TOP + H - 2) / 2 - Math.sin(ang)) * CM, ((BED0 + BACK + 14) / 2 + Math.cos(ang)) * CM); g.add(pnl);
    // filler between the frame and the foot block, and the feet
    pad(g, W, TOP - FEET, SEAT0 - BED0, 0, (FEET + TOP) / 2, (BED0 + SEAT0) / 2, fab, 1.2);
    for (const sx of [-1, 1]) for (const z of [BACK + 6, SEAT0 - 4]) flat(g, 8, FEET, 5, sx * (W / 2 - 10), FEET / 2, z, black);

    // --- cushions (folded only): back cushion leaning on the frame, seat cushion on the foot block ---
    const backC = new THREE.Group(); backC.position.set(0, 64 * CM, (SEAT0 - 8.5) * CM); backC.rotation.x = -0.2; g.add(backC);
    pad(backC, W - 4, 44, 20, 0, 0, 0, fab, 6);
    const seatC = new THREE.Group(); g.add(seatC);
    pad(seatC, W, CUSH, FRONT - SEAT0, 0, TOP + CUSH / 2, (SEAT0 + FRONT) / 2, fab, 3.5);

    // --- foot end: the front part of the base, pulled out on the joint ---
    const foot = joint(g, 0, 0, 0, { key: 'lozko', slide: true, max: PULL, def: 0 });
    pad(foot, W, TOP - FEET, FRONT - SEAT0, 0, (FEET + TOP) / 2, (SEAT0 + FRONT) / 2, fab, 2.5);
    flat(foot, W - 6, 0.4, FRONT - SEAT0 - 4, 0, TOP + 0.1, (SEAT0 + FRONT) / 2, fab); // flap seam on top
    for (const sx of [-1, 1]) flat(foot, 8, FEET, 5, sx * (W / 2 - 10), FEET / 2, FRONT - 6, black);

    // --- the bed between the frame and the foot end: metal frame, slats, two quilted mattress parts; built for
    // the full length L0 and scaled along z as the foot end comes out ---
    const L0 = SEAT0 + PULL - BED0, bed = new THREE.Group(); bed.position.z = BED0 * CM; g.add(bed);
    for (const sx of [-1, 1]) flat(bed, 2.5, 4, L0, sx * (W / 2 - 6), 16, L0 / 2, metal);
    for (let i = 0; i < 12; i++) flat(bed, W - 14, 0.8, 5.5, 0, 18.4, 4 + i * (L0 - 8) / 11, quilt);
    const half = L0 / 2;
    for (const k of [0, 1]) {
      pad(bed, W - 3, 8, half - 1, 0, 23.5, half * k + half / 2, quilt, 2.5);
      for (let i = 1; i < 6; i++) flat(bed, 0.6, 0.3, half - 6, -W / 2 + 1.5 + i * (W - 3) / 6, 27.55, half * k + half / 2, seam); // quilting lines
    }
    for (const sx of [-1, 1]) flat(bed, 2.5, 14, 2.5, sx * (W / 2 - 6), 7, half, metal); // folding legs at the joint of the two parts

    const hs = foot.userData.hinge;
    hs.drive = v => {
      foot.position.z = v * CM;
      const len = SEAT0 + v - BED0;
      bed.visible = v > 0.5; bed.scale.z = Math.max(0.01, len / L0);
      backC.visible = seatC.visible = v <= 0;
    };
    return shadows(g);
  },
};
