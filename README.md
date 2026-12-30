# Gabinet 2 3D

An interactive 3D model of a second home office (314 × 403 cm finished, 260 cm high) that runs in the browser, built
with Three.js. It reuses the engine of the vestibule ([wiatrolap-3d](https://github.com/sq2cet/wiatrolap-3d)) and the
choices of the first office ([gabinet-3d](https://github.com/sq2cet/gabinet-3d)): the Quick-Step vinyl floors, the
Porta room door, the wall paint palette, the door and floor colours and the Liderwood terrace. Orbit and zoom the view,
drag furniture around, open the doors, drawers and the secretary's fall front by dragging them, change wall paint,
flooring and the lighting in the side panel.

The user interface is in Polish.

**Status:** room shell from the owner's sketch of the raw walls and construction photos: a north-facing garden door
(90 opening + 60 fixed, no threshold) onto a terrace, the room door in the corner opposite, electrical boxes from the
photos (switches and the floor-heating thermostat fixed, sockets movable). Furniture (all movable): a black-oak
secretary bookcase (the bookcase's size, 100 × 30 × 180; its fall front is a 10 cm box with letter trays, held by two
slanted supports that swing out of the sides' front edges), a second bookcase with a cabinet as in the first office (black oak; here without the
sliding glass in the upper niche), an IKEA EKET 70 × 35 × 70 cabinet on legs without doors, the IKEA
MARKUS office chair from the first office, the first office's MacBook Pro 16 on the secretary's open fall front, the bedroom's IKEA PAX 100 × 37 × 236 wardrobe in
brown (dark grey frame, BJÖRNESKOGEN walnut doors), an IKEA KIVIK 1-seat sofa bed that unfolds to 223 cm and a Savineo loft pendant on the ceiling outlet.
The default layout is the owner's: the EKET in the window-side corner of the door wall, the secretary and the
bookcase along the door wall, the chair at the open fall front. The PAX stands on the west wall in the window corner; the KIVIK backs onto the west wall in the south corner and unfolds into the room.

## Running locally

The site is plain static files: nothing to install, no build step. ES modules need an HTTP server
(opening `index.html` via `file://` will not work):

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Three.js 0.160 is loaded from the jsDelivr CDN through the `importmap` in `index.html`, so an internet connection is required.

Settings and the layout are saved in the browser's `localStorage` (key `gabinet2-3d-v1`, separate from the other rooms),
so every visitor has their own layout. "Kopiuj układ (JSON)" copies the current layout to the clipboard.

## Controls

| Action | How |
|---|---|
| Orbit the view | drag the background |
| Zoom | mouse wheel |
| Pan | right mouse button |
| Move a piece | drag it |
| Rotate a piece | right button / Ctrl + drag, the orange ring, keys R (90°), Q/E (15°) |
| Doors, drawers, lids | drag the part |
| Secretary fall front | drag it towards you, or "Otwórz" / "Zamknij" in the panel |

## Conventions (carried over from gabinet-3d)

Geometry and data
- Config in centimetres, scene in metres (`CM = 0.01`). Plan x → scene x, plan y → scene z. `ROOM.facing` is the compass
  bearing of the plan's −y (outward through wall 0, where the window must be): here 0 — the garden door faces north, as in the first office.
- `ROOM.points` are the finished inner wall faces (raw sketch minus 2 cm of plaster); wall thickness per wall. A plan may
  be L-shaped: the part of its bounding box outside the polygon is a solid obstacle.
- Heights read from construction photos are measured from the bare slab and converted to the finished floor
  (`ROOM.screed`, ~17 cm of screed with underfloor heating). Items marked `fin` are already measured from the finished floor.
- Dimensions from manufacturers win; anything estimated from photos is noted in the module header and in the
  "Źródła i założenia" panel.

Behaviour
- Nothing passes through walls, windows or other pieces. A piece that already overlaps (old layout, re-shown item)
  may move out but never further in.
- Every moving part (the room door and the garden-door sash, the secretary's doors, drawers, fall front and its small cupboard) opens by dragging or from the panel and stops at the first obstacle; room-door and window leaves
  have computed stop angles that account for walls (along their own length) and furniture. Each leaf keeps its own
  angle (`state.open`, keys from `leafList` in room.js).
- Openings: `type` window (raised sill, or flush with the floor = terrace door), door or passage (no leaf). A window
  may be split into `parts` — fixed glazing with n panes or an opening leaf hinged at its start or end; `noSill` leaves
  out the inner sill board (a window above a worktop).
- (Engine) an opening with `exterior: true` is an entrance door: a fixed leaf (style and colour from `fixed`) in the external
  wall, opening outwards onto the landscape; it is left out of the room-door panel.
- Wall-hung items hide together with their wall in the cutaway view.
- Wall-hung items have an adjustable height; ceiling items an adjustable drop.
- A joint may list rigid `parts` (hinge.parts()) checked one by one for collisions, and room door leaves stop at them
  (engine feature from wiatrolap-3d, used there by the attic ladder).
- All stored state is validated on load (`fix()` in app.js): unknown values fall back to defaults.

Look
- Wall paint palette uses light shades only.
- Wood is matte, never glossy, and must show grain.
- Floors are realistic textures built from manufacturer sample photos, straight lay (never herringbone).
- Lighting: the sun is computed astronomically for central Poland (date chips + hour slider, CET/CEST). The ceiling is
  assumed present even when hidden, and walls hidden by the cutaway still cast shadows. Shadows are soft (VSM, radius 4).
  Lamp light should bounce off the ceiling (diffuse fill), not only shine directly. A room without a window gets no
  daylight at all (the day / time controls are hidden).

Code
- Comments, README and commit messages in English; UI text in Polish.
- One module per piece of furniture in `js/furniture/`, registered in `index.js` (contract documented in `common.js`).
- Rebuilt models release GPU memory (`disposeTree`); shared materials and textures are marked with `keep()`.
- Door, window, terrace and outside-view panel sections appear only when `ROOM.openings` contains a door or window;
  the electrical toggle only when `ROOM.electrical` has wall boxes (ceiling spots do not count).
- Public code gives only a generalised location ("central Poland", 52.0° N 18.5° E).
- Construction photos stay in `ref/`, which is never committed.

## Structure

```
index.html              page, styles, importmap
js/config.js            room geometry (plan, openings, electrical fixtures) and the default layout, in cm
js/room.js              walls, floor, ceiling, door, window, skirting, sockets; cutaway (hiding walls facing the camera)
js/outside.js           the world outside the window (terrace, lawn, meadow, forest, sky) and the corridor behind the door
js/textures.js          vinyl floor textures; GPU resource disposal helpers
js/app.js               scene, state, settings panel, collisions, dragging, lighting and the sun
js/furniture/common.js  shared materials and geometry helpers; the furniture module contract
js/furniture/*.js       one module per piece, registered in index.js
assets/podlogi/         vinyl plank textures (colour, relief, thumbnail)
assets/taras/           terrace decking textures (Liderwood)
```

## Adding a piece

1. Create `js/furniture/<name>.js` exporting `{ id, name, dims: { w, d, h }, build(params) }`.
   `build` returns a `THREE.Group` whose origin is the centre of the base on the floor, front facing +z, in metres.
   The optional fields (`collide`, `variants`, `actions`, `sliders`, `presses`, `size`, `wall`, `ceiling`, `dropRange`, `surface`) are documented at the top of
   `js/furniture/common.js`.
2. Import the module in `js/furniture/index.js` (every exported object with an `id` and `build` becomes a catalog entry).
3. Add an entry to `LAYOUT` in `js/config.js` (position in cm, rotation in degrees).

## Data sources

- Room: the owner's hand sketch of the raw walls (318 × 407; the window wall adds up to 312 — the owner keeps 318 with
  the window 62 cm from the west corner), the external wall build-up as in the other rooms (25 cm block + 21.5 cm
  insulation). Installation boxes from construction photos, heights estimated by counting block courses (~25 cm) and
  block lengths (~37.5 cm), minus ~17 cm of screed. The ceiling outlet position is assumed (room centre).
- Garden door and terrace: as in [gabinet-3d](https://github.com/sq2cet/gabinet-3d) (150 raw, 90 + 60; terrace 2 m
  deep per the owner, 6 m wide assumed). Seen from inside (owner): the opening leaf on the left, hinged at the
  west jamb and opening to the left, the fixed part on the right.
- Secretary bookcase: the owner's photos (closed and open); no dimensions given — 100 × 30 × 180 cm, the same as the bookcase
  beside it (owner); the heights of its parts keep the proportions read from the photos. Same materials and hardware
  as the first office's bookcase (black stained oak, bronze bail pulls, keyhole escutcheons).
- Bookcase with a cabinet: the first office's piece without its sliding glass (gabinet-3d: 100 × 30 × 180, heights measured on
  the owner's photo). The black-oak texture and hardware helpers live in `js/furniture/dab.js`.
- IKEA EKET cabinet combination with legs 70 × 35 × 80 (393.880.00): ikea.com/pl (one 70 × 35 × 70 cabinet with one
  shelf, solid birch legs); doors left off at the owner's request; panel thickness and leg inset assumed.
- IKEA MARKUS office chair: the manufacturer's drawing (as in gabinet-3d).
- IKEA PAX 100 × 37 × 236 (`js/furniture/pax.js`): the module from
  [sypialnia-3d](https://github.com/sq2cet/sypialnia-3d), in brown in IKEA's colours (owner): IKEA has no brown frame,
  so the default is its PAX / BJÖRNESKOGEN combination — dark grey frame, walnut-veneer doors 50 × 229; TONSTAD
  brown-stained oak doors, a white frame, FARDAL and mirror doors are variants. The veneer grain is procedural.
- IKEA KIVIK 1-seat sofa bed, Kelinge grey-turquoise (`js/furniture/kivik.js`): IKEA's dimension drawing (90 × 97 × 86,
  seat 43 high and 60 deep; unfolded 223 long, bed 197 × 90, foot end 28) and product photos; the corduroy is the first
  office's sofa fabric. Cushion thicknesses and the backrest wedge are assumptions.
- MacBook Pro 16" M3 (`js/furniture/sprzet.js`, copied from gabinet-3d with the Dell monitor and the keyboard, which stay in the catalog): Apple's specifications. It lies on the secretary's open fall front (`surface: 80`, flush with the EKET top per the owner; `top` = the usable area in front of the carcass); while something lies there the fall front does not close.
- Savineo Edison RETRO Loft E27 large pendant: the seller's dimension drawing (shade Ø41.5, chain up to 90 cm, canopy
  Ø10 × 2, max 135 cm); the shade profile and the holder housing traced from the product photo.
- Floors: Quick-Step Liv and Fuse vinyl, built from the manufacturer's sample photos (as in gabinet-3d).
