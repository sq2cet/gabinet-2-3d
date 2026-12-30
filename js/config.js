// Room configuration. All dimensions in centimetres.
// Plan: x to the right, y down. Points are the FINISHED inner faces (plaster 2 cm on every raw face).
// Source: owner's hand sketch of the raw walls + construction photos.
//   Raw room 318 × 407 → finished 314 × 403. The sketch's window wall adds up to 312 (100 + 60 + 90 + 62): the owner
//   keeps 318 and the window 62 from the corner away from the door, so the door-side pier is 106.
//   Openings: finished offset = raw offset (both the corner and the jamb get 2 cm of plaster), width = raw − 4.
// The plan is turned so that the window wall is wall 0 (the landscape is built beyond it). The window faces north, as in
// the first office (owner), so plan "up" (−y) is north and +x is east.

export const ROOM = {
  name: 'Gabinet 2',
  note: 'Szkic właściciela 318 × 407 cm w stanie surowym (−2 cm tynku z każdej strony → 314 × 403), drzwi balkonowe na północ jak w pierwszym gabinecie, drzwi przy narożniku; puszki ze zdjęć z budowy.',
  height: 260, // from the finished floor, as in the other rooms on this storey
  // Construction photos show the bare slab; the finished floor (screed with underfloor heating) is ~17 cm higher.
  screed: 17,
  // compass bearing (°) of the plan's −y direction (outward through wall 0): 0 = north, as in the first office
  facing: 0,

  // Wall i runs from points[i] to points[i+1].
  points: [[0, 0], [314, 0], [314, 403], [0, 403]],
  walls: [
    { name: 'Ściana z oknem', thickness: 46.5 },        // external, north: 25 + 21.5 insulation (as in the first office)
    { name: 'Ściana z drzwiami', thickness: 25 },       // internal, east, towards the corridor (assumed)
    { name: 'Ściana południowa', thickness: 25 },       // internal (assumed)
    { name: 'Ściana zachodnia', thickness: 46.5 },      // external (corner room, assumed)
  ],

  // offset = distance from points[wall] to the edge of the opening, along the wall.
  openings: [
    // Garden door as in the first office: 150 raw (→ 146), 90 opening + 60 fixed; raw sill 15 / height 226 above the
    // slab → no threshold above the finished floor. Owner: the fixed part on the right (east, seen from inside), the
    // opening leaf on the left (west), hinged at the west jamb so it opens to the left.
    { id: 'okno', name: 'Drzwi balkonowe', type: 'window', wall: 0, offset: 62, width: 146, sill: 15, height: 226,
      sashWidth: 88, sashSide: 'left' },
    // Door: 94 raw opening (407 − 313) in the corner with the south wall (→ 90); hinges on the corner side, opens into
    // the room (sketch); the same Porta door as in the other rooms
    { id: 'drzwi', name: 'Drzwi', type: 'door', wall: 1, offset: 313, width: 90, height: 207, hinge: 'end', swing: 'in' },
  ],

  // Fixed electrics (fin: height from the finished floor; otherwise from the slab, measured on the construction photos
  // by counting block courses ~25 cm and block lengths ~37.5 cm, and converted below). Sockets are movable LAYOUT items.
  electrical: [
    // door wall, ~16 cm from the door jamb: two stacked boxes (light switch, floor-heating thermostat below, as in the
    // first office), ~145 / ~130 raw
    { wall: 1, offset: 297, h: 145, kind: 'lacznik' },
    { wall: 1, offset: 297, h: 130, kind: 'termostat' },
    // window wall, the pier towards the door, ~18 cm from the window: light switch (outdoor light, as in the first
    // office), ~130 raw
    { wall: 0, offset: 230, h: 130, kind: 'lacznik' },
    // ceiling light outlet (photos: the conduit runs from the door wall into the room; position assumed — the middle);
    // the pendant hangs on it
    { ceiling: true, x: 157, y: 201.5, kind: 'sufit', mounted: true },
  ],

  // terrace in front of the garden door, as in the first office: 2 m deep (owner), 6 m wide (assumed), centred on it
  outside: { deckShift: 0, deckW: 600, deckD: 200 },
};

// Convert photo-based heights to the finished-floor level
for (const o of ROOM.openings) if (o.type === 'window') {
  const top = o.sill + o.height;
  o.sill = Math.max(0, o.sill - ROOM.screed); o.height = top - ROOM.screed - o.sill;
}
for (const e of ROOM.electrical) if (!e.ceiling && !e.fin) e.h -= ROOM.screed; // fin: height already measured from the finished floor

// Furniture layout (drag with the mouse): x, y = base centre on the plan (cm),
// rot = rotation in degrees (0 = furniture front faces down the plan), elev = mounting height (cm).
// Owner's layout (exported from the app, 2026-12-30): EKET in the window-side corner of the door wall, the secretary
// beside it on the door wall with the bookcase next to it, the chair turned towards the open fall front; the PAX on
// the west wall in the window corner, the KIVIK on the west wall in the south corner.
export const LAYOUT = [
  // IKEA EKET cabinet 70 × 35 × 70 on wooden legs (combination 393.880.00, 70 × 35 × 80), dark grey, without the
  // doors (owner): open, one shelf; against the window wall in the north-east corner
  { id: 'eket', type: 'eket-70-nogi', x: 279, y: 21.3, rot: 0 },
  // secretary bookcase in black oak (owner's photos; the same size as the bookcase, owner) on the door wall; its open
  // writing surface is flush with the EKET top (80 cm). The fall front is open by default: the export lists only the
  // joints the owner moved, and the laptop lies on the fall front
  { id: 'sekretarzyk', type: 'sekretarzyk', x: 299, y: 89.9, rot: -90, joints: { klapa: 90, prawe: 0, 'szuflada-prawa': 0, lewe: 0 } },
  // MacBook Pro 16 from the first office on the open fall front: x, z relative to the secretary's centre (z > 0 = forward)
  { id: 'macbook', type: 'macbook-pro-16', parent: 'sekretarzyk', x: 0, z: 34, rot: 0 },
  // office chair from the first office (IKEA MARKUS), facing the secretary
  { id: 'krzeslo', type: 'markus', x: 197.4, y: 108.5, rot: 85 },
  // bookcase with a cabinet in black oak, the same as in the first office (owner: a second one here), on the door
  // wall next to the secretary
  { id: 'regal', type: 'regal', x: 299, y: 190.5, rot: -90 },
  // IKEA PAX 100 × 37 × 236 wardrobe as in the bedroom (owner), in brown: dark grey frame with BJÖRNESKOGEN walnut
  // doors (IKEA's PAX / BJÖRNESKOGEN combination); on the west wall in the corner with the window wall
  { id: 'szafa', type: 'pax-100', x: 18.5, y: 50, rot: 90, drzwi: 'bjorneskogen', korpus: 'ciemnoszary', joints: { lewe: 0, prawe: 0 } },
  // IKEA KIVIK 1-seat sofa bed (owner), backrest against the west wall in the south corner; unfolded it
  // reaches 223 cm into the room. 3 cm clear of the south wall (owner's 358 → 355): flush, the foot block would catch
  // the socket on that wall while unfolding
  { id: 'fotel', type: 'kivik-1-rozkladana', x: 54.3, y: 355, rot: 90 },
  // Savineo Edison loft pendant Ø41.5, black, on the ceiling outlet; drop = ceiling → shade rim (cm)
  // chain halved by the owner (63 → 32 cm)
  { id: 'lampa', type: 'savineo-loft-41', x: 157, y: 201.5, rot: 0, drop: 68 },
  // ---- sockets (box centre = elev + 4.25; raw heights from the photos minus the screed) ----
  // window wall, ~58 from the door-side corner: triple, ~47 raw
  { id: 'gn-1', type: 'gniazdo', x: 260, y: 1.1, rot: 0, elev: 25.75, krotnosc: 'potrojne' },
  // door wall, ~43 cm left of the switch column: ~40 raw
  { id: 'gn-2', type: 'gniazdo', x: 312.9, y: 254, rot: -90, elev: 18.75 },
  // south wall, ~160 from the south-west corner: ~45 raw
  { id: 'gn-3', type: 'gniazdo', x: 158, y: 401.9, rot: 180, elev: 23.75 },
  // west wall, ~60 from the south-west corner: ~45 raw
  { id: 'gn-4', type: 'gniazdo', x: 1.1, y: 343, rot: 90, elev: 23.75 },
];
