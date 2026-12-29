// Secretary bookcase (sekretarzyk) — oak stained black, the same family as the bookcase with a cabinet in the first
// office (black oak, rounded mouldings, bronze bail pulls with shell back plates, keyhole escutcheons).
// Owner's photos (closed / open). Size: the same as the bookcase beside it (owner) — 100 × 30 × 180 cm (W × D × H); the
// heights keep the proportions read from the photos (converging verticals corrected): feet 12, base moulding to 17, two
// doors 17…66.5, rail, fall front 70…120, two drawers 121.6…134.3, rounded ledge to 138.7, open niche with one shelf,
// crown 176…180.
// The fall front is a box (open photo; 10 cm deep to fit the 30 cm carcass): its outer face, a writing board on the
// inside and letter trays with curved finger cut-outs between them (right part; the left part open). It pivots on its
// outer bottom edge and lies on the rail when open, so the writing surface is 80 cm high (owner: flush with the EKET top), level with the compartment
// floor behind it. Two slanted supports hold it: the lower parts of the sides' rounded front edges (closed photo: split
// a little above the fall front's bottom) swing out from their foot pivots as the box comes down.
// Behind the fall front: a pigeonhole rack (left), two small drawers (middle) and a small cupboard with a lock (right).
// Everything opens: doors, drawers, the fall front (down to horizontal), the small drawers and the cupboard door.
import * as THREE from 'three';
import { CM, joint, shadows } from './common.js';
import { mats, box, rod, shellPull, escutcheon, frame, drawer } from './dab.js';

const SK = { W: 100, D: 30, H: 180 };
export default {
  id: 'sekretarzyk',
  name: 'Sekretarzyk z biblioteczką (czarny dąb)',
  dims: { w: SK.W, d: SK.D, h: SK.H },
  // things on the open fall front (laptop): writing surface at 80 cm, from the carcass front 50 cm forward, between the
  // sides; the fall front does not close while something lies on it
  surface: 80,
  top: { x0: -SK.W / 2 + 3.5, x1: SK.W / 2 - 3.5, z0: SK.D / 2 - 1, z1: SK.D / 2 + 49, joint: 'klapa', min: 90 },
  actions: [
    { key: 'klapa', label: 'Klapa (blat do pisania)', on: 'Otwórz', off: 'Zamknij' },
    { key: 'lewe', label: 'Lewe drzwi', on: 'Otwórz', off: 'Zamknij' },
    { key: 'prawe', label: 'Prawe drzwi', on: 'Otwórz', off: 'Zamknij' },
    { key: 'szuflada-lewa', label: 'Lewa szuflada', on: 'Wysuń', off: 'Wsuń' },
    { key: 'szuflada-prawa', label: 'Prawa szuflada', on: 'Wysuń', off: 'Wsuń' },
  ],
  build() {
    const m = mats(), g = new THREE.Group(), { W, D, H } = SK, hw = W / 2, F = D / 2, S = 3.5;
    const foot = 12, base1 = 17, door1 = 66.5, flap0 = 70, flap1 = 120, BD = 10, wr = flap0 + BD, SUP = 76, drw0 = 121.6, drw1 = 134.3, ledge = 138.7, crown0 = 176;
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
    box(g, iw, 1.8, D - 6, 0, (base1 + door1) / 2, -2, m.wood, { r: 0.3, along: 'u' });
    const dy0 = base1 + 0.4, dy1 = door1 - 0.4, dw = (iw - 0.6) / 2 - 0.3, dh = dy1 - dy0, dyc = (dy0 + dy1) / 2, dz = F - 0.8;
    for (const s of [-1, 1]) {
      const hx = s * (iw / 2 - 0.3);
      const door = joint(g, hx, dyc, dz, { key: s < 0 ? 'lewe' : 'prawe', dir: -s, s: 1, max: 105 });
      box(door, dw, dh, 2, -s * dw / 2, 0, -1, m.wood, { r: 0.4 });
      escutcheon(door, -s * dw + s * 3.6, 39.5 - dyc, 0, m);
      shellPull(door, -s * dw + s * 7, 39.5 - dyc, 0, 5.5, true, m.bronze);
      for (const hy of [dy1 - 8, dy0 + 8]) box(g, 1.2, 5, 0.3, hx, hy, dz + 0.15, m.bronze); // hinge knuckles
    }
    // rail between the doors and the fall front, worn on the edge
    box(g, iw, flap0 - door1, D - 2, 0, (door1 + flap0) / 2, -1, m.wood, { r: 0.6, along: 'u' });
    rod(g, iw, 0.9, 0, flap0 - 0.9, F - 1.6, 'x', m.worn);

    // ---- writing compartment behind the fall front
    const zb = -F + 1, cz = zb + 8; // interior parts 16 deep, from the back to cz + 8
    box(g, iw, 1.6, F - 0.8 - BD + F - 1, 0, wr - 0.8, (-F + 1 + F - 0.8 - BD) / 2, m.wood); // compartment floor, level with the open writing board
    box(g, iw, BD, 1.6, 0, flap0 + BD / 2, F - 0.8 - BD - 0.8, m.wood); // its front, seen above the rail when the box is down
    // pigeonhole rack (left): two rows of slots
    const px0 = xi0 + 0.5, px1 = -4, pr = [wr + 4, (wr + flap1 - 2) / 2, flap1 - 6];
    for (const y of pr) box(g, px1 - px0, 0.8, 15, (px0 + px1) / 2, y, cz - 0.5, m.inner);
    for (let k = 0; k <= 7; k++) { const x = px0 + (px1 - px0) * k / 7; for (let r = 0; r < 2; r++) box(g, 0.6, pr[r + 1] - pr[r] - 0.8, 14, x, (pr[r] + pr[r + 1]) / 2, cz - 1, m.inner); }
    // two small drawers (middle) with brass knobs
    const sx0 = -3, sx1 = 19, sdw = sx1 - sx0, sh = (pr[2] - pr[0]) / 2 - 0.7;
    for (const x of [sx0 - 0.4, sx1 + 0.4]) box(g, 0.8, pr[2] - pr[0], 15, x, (pr[0] + pr[2]) / 2, cz - 0.5, m.inner);
    box(g, sdw, 0.8, 15, (sx0 + sx1) / 2, pr[0], cz - 0.5, m.inner);
    [['szufladka-dolna', pr[0] + 0.5], ['szufladka-gorna', pr[0] + sh + 1.1]].forEach(([key, y0]) => drawer(g, key, (sx0 + sx1) / 2, y0, sdw - 0.4, sh, 14, cz + 8, 12, m, j => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.9 * CM, 14, 10), m.brass); k.scale.z = 0.7; k.position.set((sx0 + sx1) / 2 * CM, (y0 + sh / 2) * CM, (cz + 8.4) * CM); j.add(k);
    }));
    // small cupboard (right) with a door hinged on the right and a lock on its free edge
    const cx0 = sx1 + 1.2, cx1 = xi1 - 0.3, cdz = cz + 8.2;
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
    for (const sx of [-1, 1]) shellPull(flap, sx * 21, fh - 5.5, 0, 5.5, false, m.bronze);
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
      drawer(g, s < 0 ? 'szuflada-lewa' : 'szuflada-prawa', x, drw0 + 0.3, dwW, dhh, D - 6, F - 0.8, 20, m, j => shellPull(j, x, drw0 + 0.3 + dhh / 2, F - 0.8, 6, false, m.bronze));
    }

    // ---- ledge (rounded, protruding) and the open niche with one shelf, framed by a rounded moulding
    box(g, W - 2 * S + 0.4, ledge - drw1, D + 1.4, 0, (drw1 + ledge) / 2, 0.7, m.wood, { r: 1.6, along: 'u' });
    rod(g, W - 2 * S, 1.5, 0, (drw1 + ledge) / 2, F + 1.2, 'x', m.worn);
    box(g, iw, 2, D - 5, 0, (ledge + crown0) / 2, -2.5, m.wood, { r: 0.4, along: 'u' });
    frame(g, 0, (ledge + crown0) / 2, W - 0.4, crown0 - ledge, 3.6, 2.6, F - 0.3, m.wood, 1.2);
    return shadows(g);
  },
};
