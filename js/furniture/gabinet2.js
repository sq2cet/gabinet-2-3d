// Furniture of the second office.
import * as THREE from 'three';
import { CM, box, shadows } from './common.js';
import { keep } from '../textures.js';

// IKEA EKET cabinet combination with legs, 70 × 35 × 80 cm (393.880.00, dark grey / wood): the EKET 70 × 35 × 70
// cabinet with one adjustable shelf on four solid birch legs (clear lacquer), 10 cm. The owner wants it WITHOUT the
// doors: an open box. Carcass and back are foil-covered in the cabinet's colour. Panel thickness and leg shape/inset
// are assumed (typical for EKET; not given by IKEA). Origin: base centre on the floor, front towards +z.
const EK = { W: 70, D: 35, H: 70, T: 1.6, LEG: 10 };
const ekMats = {};
function ekMat(kolor) {
  if (ekMats[kolor]) return ekMats[kolor];
  return (ekMats[kolor] = keep(new THREE.MeshStandardMaterial({ color: kolor === 'bialy' ? 0xf3f2ee : 0x404145, roughness: 0.55 })));
}
const birch = keep(new THREE.MeshStandardMaterial({ color: 0xd8b98d, roughness: 0.6 }));

export const eket = {
  id: 'eket-70-nogi', name: 'Szafka IKEA EKET 70 × 35 × 70 na nóżkach, bez drzwi', short: 'szafka EKET',
  dims: { w: EK.W, d: EK.D, h: EK.H + EK.LEG },
  variants: [{ key: 'kolor', label: 'Kolor', def: 'ciemnoszary', opts: [['ciemnoszary', 'Ciemnoszary'], ['bialy', 'Biały']] }],
  build({ kolor = 'ciemnoszary' } = {}) {
    const m = ekMat(kolor), g = new THREE.Group(), { W, D, H, T, LEG } = EK, y0 = LEG;
    // carcass: top, bottom, sides, back (open front)
    box(g, W, T, D, 0, y0 + T / 2, 0, m, { r: 0.15, along: 'u' });
    box(g, W, T, D, 0, y0 + H - T / 2, 0, m, { r: 0.15, along: 'u' });
    for (const s of [-1, 1]) box(g, T, H - 2 * T, D, s * (W / 2 - T / 2), y0 + H / 2, 0, m, { r: 0.15 });
    box(g, W - 2 * T, H - 2 * T, 0.6, 0, y0 + H / 2, -D / 2 + 0.3, m);
    // one shelf in the middle, set back 1 cm from the front edge
    box(g, W - 2 * T - 0.2, T, D - 1.6, 0, y0 + H / 2, 0.3 - 0.5, m, { r: 0.1, along: 'u' });
    // four tapered birch legs, 5 cm in from the sides and 4 cm from the front and back
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.7 * CM, 1.25 * CM, LEG * CM, 20), birch);
      leg.position.set(sx * (W / 2 - 5) * CM, (LEG / 2) * CM, sz * (D / 2 - 4) * CM); g.add(leg);
    }
    return shadows(g);
  },
};

// Savineo Edison RETRO loft pendant, large: black metal dome Ø41.5 with a white inside, a slotted lamp-holder housing,
// a flat-bar bracket over it, chain up to 90 cm, canopy Ø10 × 2; max height 135 cm, 1 × E27 (seller's dimension
// drawing). The seller's "35 cm" is the lamp body (bracket top → rim): the dome profile and the housing proportions are
// traced from the product photo. Ceiling item: origin at the shade's bottom rim, the canopy at +drop.
const SV = { R: 20.75, TOP: 14, BODY: 34, CAN: 2 };
function domeProfile(inset = 0) {
  // quarter ellipse from the rim up to the flat top at r 9.5, rolled lip at the rim
  const pts = inset ? [] : [[SV.R, 0], [SV.R + 0.15, 0.4]];
  for (let i = 0; i <= 16; i++) {
    const t = (i / 16) * Math.PI / 2;
    pts.push([9.5 + (SV.R - 0.15 - 9.5) * Math.cos(t) - inset, 0.8 + (SV.TOP - 0.8) * Math.sin(t) - (inset ? 0.15 : 0)]);
  }
  if (inset) pts.unshift([SV.R - 0.3, 0.6]);
  else pts.push([8, SV.TOP]);
  return pts.map(([r, y]) => new THREE.Vector2(Math.max(0.2, r) * CM, y * CM));
}
// housing above the dome: collar, flared neck, slotted cage (separate), cap
const HOUSING = [[8, 14], [9.2, 14.3], [9.2, 15.2], [7.8, 15.6], [5.6, 17], [3.9, 19], [3.6, 20]];
const CAP = [[3.6, 27], [4.6, 27.3], [4.6, 29.5], [3.9, 30], [1.6, 31], [0, 31.2]];

export const savineo = {
  id: 'savineo-loft-41', name: 'Lampa wisząca Savineo Edison RETRO Loft Ø41,5, czarna', short: 'lampa loft', ceiling: true, lamp: true,
  dims: { w: 41.5, d: 41.5, h: 100 }, diam: 41.5, dropRange: [40, 135],
  build({ drop = 100 } = {}) {
    const g = new THREE.Group();
    const black = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.5, metalness: 0.35 });
    const inner = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.45, side: THREE.BackSide, emissive: 0xffd9a6, emissiveIntensity: 0 });
    const slotM = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.8 });
    const lathe = (p, mat) => { const ms = new THREE.Mesh(new THREE.LatheGeometry(p, 64), mat); g.add(ms); return ms; };
    lathe(domeProfile(), black);
    const ins = lathe(domeProfile(0.25), inner);
    const v2 = a => a.map(([r, y]) => new THREE.Vector2(r * CM, y * CM));
    lathe(v2(HOUSING), black); lathe(v2(CAP), black);
    // slotted cage: a dark core with six vertical ribs around it
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3.1 * CM, 3.1 * CM, 7 * CM, 24), slotM); core.position.y = 23.5 * CM; g.add(core);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, rib = new THREE.Mesh(new THREE.BoxGeometry(1.9 * CM, 7 * CM, 0.7 * CM), black);
      rib.position.set(Math.sin(a) * 3.35 * CM, 23.5 * CM, Math.cos(a) * 3.35 * CM); rib.rotation.y = a; g.add(rib);
    }
    // flat-bar bracket over the housing: a cross bar on the cap with legs turned down at its ends
    box(g, 23.2, 1.2, 0.5, 0, 31.6, 0, black);
    for (const s of [-1, 1]) box(g, 1.2, 8, 0.5, s * 11, 27.6, 0, black);
    // hanging loop, chain and canopy
    const loop = new THREE.Mesh(new THREE.TorusGeometry(1.1 * CM, 0.25 * CM, 8, 20), black); loop.position.y = 33.3 * CM; g.add(loop);
    const top = SV.BODY + 0.6, len = Math.max(0, drop - SV.CAN - top), pitch = 2.6, n = Math.max(0, Math.round(len / pitch));
    const linkG = new THREE.TorusGeometry(0.85 * CM, 0.2 * CM, 6, 16);
    for (let i = 0; i < n; i++) {
      const l = new THREE.Mesh(linkG, black); l.scale.y = 1.7; l.position.y = (top + (i + 0.5) * (len / n)) * CM;
      if (i % 2) l.rotation.y = Math.PI / 2; g.add(l);
    }
    const can = new THREE.Mesh(new THREE.CylinderGeometry(5 * CM, 5 * CM, SV.CAN * CM, 40), black); can.position.y = (drop - SV.CAN / 2) * CM; g.add(can);
    // E27 bulb inside the dome; a wide cone down out of the open bottom
    const bulbM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, emissive: 0xffd9a6, emissiveIntensity: 0 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(3.2 * CM, 20, 14), bulbM); bulb.position.y = 9 * CM; bulb.castShadow = false; g.add(bulb);
    const L = new THREE.SpotLight(0xffd7a8, 0, 0, 1.15, 0.6, 2); L.position.set(0, 8 * CM, 0); L.target.position.set(0, -1, 0);
    L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.bias = -0.0006; L.shadow.radius = 4; L.shadow.blurSamples = 10;
    Object.assign(L.shadow.camera, { near: 0.05, far: 6 });
    g.add(L, L.target);
    g.traverse(o => { if (o.isMesh && o !== bulb) { o.castShadow = o !== ins; o.receiveShadow = true; } });
    g.userData.lamp = { lights: [L], bulbs: [bulbM], shades: [inner], k: 1.2 };
    return g;
  },
};
