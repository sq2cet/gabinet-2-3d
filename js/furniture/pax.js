// IKEA PAX wardrobe, the same as in the bedroom (sypialnia-3d, szafki.js; owner: "the same PAX as in the bedroom").
import * as THREE from 'three';
import { CM, box, joint, shadows } from './common.js';
import { keep } from '../textures.js';


// IKEA PAX wardrobe with 2 hinged doors, white frame / FARDAL high-gloss white doors (s59905497) — owner's size
// 100 × 37 × 236 (frame 35 deep + doors). Frame 1.8 cm panels with a plinth; doors 49.6 × 229 cm each, overlay, soft-close
// hinges on the outer sides; no handles (push or edge grip, as in IKEA's photos — assumed); inside a hat shelf and a
// clothes rail. Variant: FARDAL high-gloss white or mirror glass doors.
const PX = { W: 100, D: 37, H: 236, T: 1.8, fd: 2, plinth: 5 };
let PM = null;
function paxMats() {
  if (PM) return PM;
  PM = {
    frame: new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.55 }),
    gloss: new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xe6ecec, roughness: 0.02, metalness: 1 }),
    rail: new THREE.MeshStandardMaterial({ color: 0xbfc1c2, roughness: 0.3, metalness: 0.9 }),
  };
  for (const m of Object.values(PM)) keep(m);
  return PM;
}
export const pax = {
  id: 'pax-100', name: 'Szafa IKEA PAX 100 × 37 × 236, 2 drzwi', cutouts: true, // may stand in front of a socket
  dims: { w: PX.W, d: PX.D, h: PX.H },
  variants: [{ key: 'drzwi', label: 'Drzwi', def: 'lustro', opts: [['fardal', 'FARDAL połysk, biały'], ['lustro', 'Lustrzane']] }],
  actions: [
    { key: 'lewe', label: 'Lewe drzwi', on: 'Otwórz', off: 'Zamknij' },
    { key: 'prawe', label: 'Prawe drzwi', on: 'Otwórz', off: 'Zamknij' },
  ],
  collide: [{ x: 0, z: 0, w: PX.W, d: PX.D, y0: 0, y1: PX.H }],
  build({ drzwi = 'lustro' } = {}) {
    const m = paxMats(), g = new THREE.Group(), { W, D, H, T, fd, plinth } = PX, cd = D - fd, z0 = -D / 2, zc = z0 + cd / 2;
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
      const mesh = box(j, dw, dh, bt, dir * dw / 2, dy + dh / 2, -fd + bt / 2, mi ? m.frame : m.gloss, { r: 0.2 });
      if (mi) box(j, dw - 0.4, dh - 0.4, 0.4, dir * dw / 2, dy + dh / 2, -0.2, m.mirror);
      mesh.castShadow = true;
    });
    return shadows(g);
  },
};
