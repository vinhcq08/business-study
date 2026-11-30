# Runway Town models: handoff report

Status on 27 Nov 2026. This is for the session that works on the game code (`world/index.html`). It lists every model that exists, where its files are, which role the game should load it under, and the markers the code needs. The human-readable version with pictures is the models report doc (https://claude.ai/artifact/Nq73VzSBUNaYWZwExxfqkK).

## Summary

- **59 models built** in Blender. 46 are exported as `.glb` to `world/models/`, and `world/models/manifest.json` lists all 46 (written by the Runway add-on). The other 13 are street pieces that are saved but not exported, because the add-on has no role for them.
- **Every exported model passed the add-on's Check model with no errors.** The only warning is the house's missing `sign` marker, which is expected: houses have no name board.
- **Each model has three files:** a build script in `tools/blender/models/<name>.py`, a source file in `art/blender/<name>.blend`, and two pictures in `review/<name>-front.png` and `review/<name>-game.png`.
- **Not done:** no git commit or push. The files are in the user's local folder, waiting to be uploaded to the repo.
- **Not yet approved:** the user has not reviewed round 2 yet (the new character body, the interiors, the staff). Treat it as a first version.

## Conventions every model follows

- 1 unit = 1 m. The front faces Blender −Y, which is the game's forward direction. Origin at the base centre with the base at Z = 0. No rotation or scale on any mesh.
- Materials are only `pal_*` (15 palette colours, including the new `pal_stone`) and `swap_*`. Swap parts are recoloured by the game: `swap_shirt`, `swap_pants`, `swap_skin`, `swap_hair`, `swap_wall`, `swap_roof`, `swap_leaves`.
- Markers are empties. A marker's −Y axis points the way the object or person placed there should face.
- Unlocks: an integer custom property `rt_level` (3 or 5) on a marker or object means it appears only from that level. Anything without it is there from Level I. The glTF export keeps it in the node's `extras`.

## People: 20 models, role and file

All people use the new **chunky toy body**. Each is a set of separate objects named `head`, `body`, `arm_L`, `arm_R`, `leg_L`, `leg_R`, with origins at the joints. The game walks them by rotating these parts about X. There are no armatures.
- **Joints (adult):** hip at Z 0.62, shoulders at Z ≈ 1.16, neck at Z 1.22.
- **Child parts:** face, hair, hands, shoes and any accessories (glasses, cane, backpack, headphones) are children of the part they move with.
- **Body proportions:** head 0.76 m tall (38% of height), body 0.60 × 0.78 × 0.46 m, legs 0.62 m including shoes, tapered arms with 0.24 m hands.

| File (`world/models/characters/`) | Role | Triangles | Height (m) | What it is |
| --- | --- | --- | --- | --- |
| `avatar.glb` | `avatar` | 286 | 2.09 | Player. The design every other person follows |
| `staff-barista.glb` | `staff:cafe` | 294 | ~2.1 | White shirt, sun-yellow apron and cap |
| `staff-developer.glb` | `staff:saas` | 294 | ~2.1 | Blue hoodie with the hood up, headphones |
| `staff-packer.glb` | `staff:shop` | 298 | ~2.1 | Yellow hi-vis vest, dark gloves |
| `staff-designer.glb` | `staff:agency` | 288 | ~2.1 | Purple beret, square glasses |
| `townsperson-ponytail.glb` | `townsperson` | 270 | 2.09 | Thick ponytail |
| `townsperson-cap.glb` | `townsperson` | 270 | 2.11 | White cap |
| `townsperson-bighair.glb` | `townsperson` | 274 | 2.14 | Big hair cloud |
| `townsperson-child.glb` | `townsperson` | 278 | 1.51 | Child: short body, big head, side bunches |
| `townsperson-teen.glb` | `townsperson` | 258 | 1.96 | Hood up |
| `townsperson-elder.glb` | `townsperson` | 278 | 1.92 | Grey hair ring, cane |
| `townsperson-slim.glb` | `townsperson` | 254 | 2.13 | Tall and thin |
| `townsperson-broad.glb` | `townsperson` | 274 | 2.08 | Broad build (1.36 m across) |
| `townsperson-round.glb` | `townsperson` | 290 | 2.00 | Round build |
| `townsperson-glasses.glb` | `townsperson` | 292 | 2.15 | Glasses and bun |
| `townsperson-backpack.glb` | `townsperson` | 290 | 2.06 | Backpack |
| `townsperson-headphones.glb` | `townsperson` | 294 | 2.13 | Headphones |
| `townsperson-stripes.glb` | `townsperson` | 278 | 2.09 | Striped shirt |
| `townsperson-tshirt.glb` | `townsperson` | 298 | 2.14 | Short sleeves |
| `townsperson-overalls.glb` | `townsperson` | 286 | 2.11 | Overalls and cap |

The 15 townsperson files are meant to be variants of one role: pick one at random per walker or customer, then recolour the swap materials. Staff keep `swap_skin` and `swap_hair`, but their work clothes are fixed palette colours.

## Buildings: 10 models (`world/models/buildings/`)

Markers on every building: `door` (front wall, ground level) and `COL_body` (a box mesh for walking collision; awnings stay outside it). Every building except the house also has:
- `sign_board`, a plain one-colour mesh. **The game should paint the name onto it at its exact size.**
- `sign`, at the centre of the board's front face.

| File | Role | Triangles | Signature look | Extra markers |
| --- | --- | --- | --- | --- |
| `cafe-exterior.glb` | `business:cafe` | 1,178 | Yellow/white striped awning, rooftop mug, outdoor table | `queue_start`, `counter`, `seat_1`, `seat_2` |
| `saas-exterior.glb` | `business:saas` | 1,076 | Two storeys, blue glass front, `</>` logo block, antenna | `queue_start` |
| `shop-exterior.glb` | `business:shop` | 888 | Red roller door, loading dock, parcel shelving | `stock_spot`, `queue_start` |
| `agency-exterior.glb` | `business:agency` | 908 | Purple sawtooth roof facing the street, big studio window, desk-lamp sculpture | `queue_start` |
| `idea-exterior.glb` | `business:idea` | 916 | Neutral shopfront; walls `swap_wall`, awning `swap_roof` | `queue_start` |
| `kiosk.glb` | `kiosk` | 572 | Green newsstand, serving hatch, magazine rack | `counter` |
| `bank.glb` | `bank` | 1,300 | Cream temple front, four columns, gold coin; dark sign board | `queue_start`, `counter` |
| `library.glb` | `library` | 1,656 | Book-spine windows, clock, reading bench | `queue_start`, `seat_1`, `seat_2` |
| `investors.glb` | `investors` | 654 | 16 m blue glass tower, gold top; dark sign board | `queue_start` |
| `house.glb` | `house` | 944 | Pitched roof `swap_roof`, walls `swap_wall`, porch | (no sign) |

The `sign` marker height varies: about 3.4–3.5 m on most buildings, 2.74 m on the kiosk (it is only 3 m tall) and 4.48 m on the bank (on the beam above the columns). The bank and investors' tower have dark (`pal_night`) boards, and the rest are white, so the painted text colour has to work on both.

## Interiors: 4 models (`world/models/interiors/`)

Each interior is a room you walk into:
- **Floor:** the floor top is at Z = 0 and the origin is at the room centre.
- **Front wall and ceiling:** separate objects named `wall_front` and `ceiling`. The game hides both for the dollhouse camera.
- **`door`:** a marker just inside the front wall.
- **Slots and stations:** the game fills each `<kind>_<n>` slot with furniture or a person, and the player walks up to a `station_*` marker to make a decision.

| File | Role | Size (m) | Triangles | Slots (Level I / +III / +V) | Stations and other markers |
| --- | --- | --- | --- | --- | --- |
| `cafe-interior.glb` | `interior:cafe` | 12 × 9 × 3.2 | 1,744 | `table` 4 / +4; `staff` 2 / +2; `equip` 1 / +1 | `station_price` (till), `station_staff` (rota board), `station_stock` (kitchen door), `station_marketing` (window poster), `queue_start` (queue runs along its −Y to the door); a plain `menu_board` mesh for the game to paint prices on |
| `saas-interior.glb` | `interior:saas` | 14 × 10 × 3.2 | 1,252 | `desk` 3 / +5 / +4; `rack` 1 / +3 / +2; `support` 1 / +1 / +1 | `station_price` (whiteboard), `station_marketing` (sales desk), `station_staff` (hiring corner); `meeting_pod` object with `rt_level` 5 |
| `shop-interior.glb` | `interior:shop` | 14 × 10 × 5 | 1,228 | `shelf` 3 / +3 / +2; `bench` 1 / +2 / +1 | `station_stock` (shelves), `station_staff` (noticeboard), `station_price` and `station_marketing` (office desk), `stock_spot` (by the loading door), `returns_spot` (returns cage) |
| `agency-interior.glb` | `interior:agency` | 12 × 9 × 3.4 | 1,300 | `desk` 2 / +3 / +3 | `station_clients` with `client_seat` (meeting table), `station_marketing` (portfolio wall), `station_staff` (hiring sofa); a plain `pinboard` mesh for job cards |

Desks in the software company and design studio are turned 180°, so the person sits facing the front of the room (towards the camera).

## Props and furniture: 12 models (`world/models/props/`)

Furniture uses the role `furniture:<file name>`. A `seat_<n>` marker marks where someone sits or stands to use the piece, at seat height, and faces the way they face.

| File | Role | Triangles | Markers | What it is |
| --- | --- | --- | --- | --- |
| `tree.glb` | `tree` | 232 | – | Faceted crown in `swap_leaves` (recolour by season) |
| `bench.glb` | `bench` | 184 | – | Backless slatted bench |
| `crate.glb` | `crate` | 104 | – | Cardboard parcel, stackable |
| `cafe-table.glb` | `furniture:cafe-table` | 272 | `seat_1`, `seat_2` | Table with two chairs facing it |
| `espresso-basic.glb` | `furniture:espresso-basic` | 144 | `seat_1` (behind it) | Small one-group machine; goes on `equip_*` |
| `espresso-pro.glb` | `furniture:espresso-pro` | 280 | `seat_1` (behind it) | Big two-group machine; goes on `equip_*` from Level III |
| `office-desk.glb` | `furniture:office-desk` | 220 | `seat_1` | Desk, monitor, chair; goes on `desk_*` and `support_*` |
| `server-rack.glb` | `furniture:server-rack` | 292 | `seat_1` (in front) | Goes on `rack_*`; more racks as users grow |
| `warehouse-shelf.glb` | `furniture:warehouse-shelf` | 216 | `stock_1`–`stock_12` (3 per deck, 4 decks) | Goes on `shelf_*`; put `parcel` on the stock markers |
| `packing-bench.glb` | `furniture:packing-bench` | 196 | `seat_1` (behind it) | Goes on `bench_*` |
| `parcel.glb` | `furniture:parcel` | 80 | – | 0.4 m box |
| `design-desk.glb` | `furniture:design-desk` | 248 | `seat_1` | Desk, big screen, drawing tablet; goes on `desk_*` |

The espresso machines' `seat_1` sits at the machine's base level, which is counter-top height when the machine is on the counter. The barista standing at `staff_1` behind the counter is the natural user.

## Built but not exported: street kit (13 models)

`art/blender/` has these: `road-straight`, `road-crosswalk`, `road-intersection` (10 × 10 m tiles), `street-lamp`, `traffic-light`, `street-sign`, `bus-stop` (with `seat_1`, `seat_2` and `queue_start`), `bin`, `planter`, `bollard`, `hydrant`, `mailbox` and `bike-rack`.
- **Road tiles:** the road runs along Y, with two 3 m lanes and 2 m `pal_stone` pavements. The pavements are 6 cm high and the kerb 12 cm. The tiles line up when placed 10 m apart or turned 90°.
- **What's missing:** a role for street pieces in the add-on (`ROLES` in `tools/blender/runway_town_exporter.py`) and in the game loader. After that they can be exported like the rest.

## Decisions the user still has to confirm

1. **Avatar and new body:** the avatar is the design every person follows, so review it first.
2. **Café slot layout:** the café was the pilot. The other three interiors copy its pattern.
3. **Cheeks:** the face's cheek blocks are skin-coloured, not pink. A pink cheek would be a 7th material, over the person limit of 6.
4. **Sign boards:** the bank and investors' tower have dark boards; the rest are white.
5. **Street kit:** not exported until a role exists.

## Files

| What | Where |
| --- | --- |
| Exported models and manifest | `world/models/` (`buildings/`, `characters/`, `interiors/`, `props/`, `manifest.json`) |
| Blender sources | `art/blender/<name>.blend`; round 1 backup in `art/blender/_v1/` |
| Build scripts | `tools/blender/models/<name>.py`. Shared code is in `tools/blender/runway_build_helpers.py`. To rebuild, check, export, save and photograph a model, set `NAMES = [...]`, then exec `tools/blender/run_model.py` in Blender |
| Add-on | `tools/blender/runway_town_exporter.py` |
| Review pictures | `review/<name>-front.png`, `review/<name>-game.png` |
| Work log | `PROGRESS.md` (checklist), `REVIEW.md` (decisions, problems) |

---

## Round 4 update (27 Nov 2026, docs/model-tasks-4.md)

This round added roles the game needs to load: `filler:<name>`, `skyline:<name>`, `vehicle:<name>` (type `vehicle`, folder `world/models/vehicles/`), and `street:<name>`. Everything below is in `world/models/manifest.json`, which now lists 101 models, all written by the add-on.

### Changed models (same file names)
- **Name signs.** These buildings now have a real name sign: cafe-exterior, saas-exterior, shop-exterior, agency-exterior, idea-exterior, bank, library, investors and kiosk.
  - `sign_board` is still one flat plain panel. It's now recessed 2 cm into a separate `sign_frame` mesh (0.2–0.25 m deep).
  - The `sign` marker sits on the panel face.
  - Lightbox signs have a `pal_glow` edge. The shop and bank have gooseneck lamps instead.
  - Paint the name onto `sign_board` as before. Its face colour is white or cream, but `pal_night` on the bank and investors.
- **kiosk.** Rebuilt.
  - Markers: `door` (0, −1.3, 0), `counter` (0, −1.55, 0), `queue_start` (0, −2.6, 0).
  - The sign centre is 3.16 m up, on a board standing on the roof.
- **Interiors.** All four gained an object named `lamps` (pendants with `pal_glow` bulbs). It is not part of `ceiling`, so it stays visible when the ceiling is hidden.
- **Street kit.** All 13 pieces are now exported as `street:<name>`: street-lamp, bin, planter, bollard, hydrant, traffic-light, street-sign, mailbox, bike-rack, bus-stop, road-straight, road-crosswalk and road-intersection. The road tiles are 10 × 10 m.

### Houses (role `house`, four new variants)
house-home, house-flats, house-workshop, house-cottage.
- Each has `swap_wall` walls, `swap_roof` roofs, `door` and `COL_body`, and stays inside 6 × 6 m plus porch, path and fence.
- The round-1 `house.glb` is still in the manifest with the same role. Leave it out of the variant pool, or ask the owner to delete it.

### Neighbour buildings (role `filler:<name>`, folder buildings/)
apartment-block, apartment-tall, corner-shop, office-block, terrace-houses, bakery, launderette, pharmacy.
- Each fits a 9 × 8 m plot, front −Y, and is under 1,500 triangles.
- Each has `swap_wall` and `swap_roof`, `door` and `COL_body`.
- corner-shop, bakery, launderette and pharmacy also have a `sign_board` and `sign` marker for a shop name.
- bakery has `seat_1` at its outside bench.

### Skyline (role `skyline:<name>`, folder buildings/)
skyline-tower (40 m), skyline-slab (20 × 8 × 24 m), skyline-twin (30 m), skyline-stepped (28 m), skyline-crane (34 m), skyline-dome (22 m).
- 214–380 triangles each, main colour `swap_wall`, `pal_glass` bands, `pal_glow` beacons.
- They are taller than the add-on's 20 m building limit, so they were exported past that one check.
- Give skyline its own height range in `model-check.html` and the add-on.

### Vehicles (role `vehicle:<name>`, type `vehicle`, folder vehicles/)
hatchback, sedan, taxi, city-bus, delivery-van, food-truck.
- Front −Y, length along Y.
- Wheels are separate objects named `wheel_FL`, `wheel_FR`, `wheel_RL`, `wheel_RR` (the bus adds `wheel_ML` and `wheel_MR`), each with its origin at the axle. Spin them about X.
- Colours: body `swap_paint` (taxi `pal_sun_yellow`, bus `pal_bright_blue`, van white with a `swap_paint` stripe), `pal_glow` headlights, `pal_brick_red` tail lights.
- Following the brief, "right" = +X: `wheel_FR` is at +X, and the bus doors and food-truck hatch face +X.
- Each has a `COL_body`.

### Street life and park (role `street:<name>`, folder props/)
- **Street life:** market-stall, ice-cream-cart, cafe-parasol-set (`seat_1`, `seat_2`), newspaper-box, atm, phone-booth, bicycle-parked, construction-set (about 6 × 4 m), rooftop-set, billboard, tree-pine (`swap_leaves`), tree-blossom (`swap_leaves`).
  - rooftop-set holds four separate objects, each with its origin at its base: `ac_unit`, `water_tank`, `antenna`, `solar_panel`.
  - billboard has a plain panel object named `ad_board` for the advert.
- **Park set:** fountain, playground, hedge (4 m, `swap_leaves`), flower-bed, picnic-table (`seat_1`, `seat_2`), park-gate (`door`, `sign` and a plain `sign_board`).

### Not exported (no add-on role yet)
- **dog:** `body` (hips), `head` (neck), `tail`, `leg_FL/FR/RL/RR` (top joints); fur `swap_hair`; 0.9 m long.
- **Hand props:** umbrella, shopping-bag, coffee-cup, each with its origin at the grip.
- Their source files are `art/blender/<name>.blend`.

## Round 5 update: the supermarket and the east district (docs/model-tasks-5.md)

All built from the brief, checked with the Runway add-on (no errors) and exported into `world/models/`; `manifest.json` now lists 126 models. Details and decisions: `REVIEW.md`.

| File | Role | Triangles | Notes for the game |
| --- | --- | --- | --- |
| `buildings/supermarket.glb` | `place:supermarket` | 1,960 | 18 x 12 m, 7.6 m tall; canopy 3 m out at the front. Markers `door` (sliding doors, left of centre), `sign` + `sign_board` (10 x 2 m board on the parapet), `trolley_spot` (just right of the door, under the canopy), `COL_body`. |
| `interiors/supermarket-interior.glb` | `interior:supermarket` | 3,752 | Same footprint, ceiling 4.2 m; hide `wall_front` and `ceiling`. **49 bays**: `shelf_1`-`40` on the four units (unit u: left side 10u-9..10u-5 front to back, right side 10u-4..10u), `shelf_41`-`45` chiller, `shelf_46`-`48` produce, `shelf_49` Deals end cap. Each on the floor at the bay's front edge, -Y towards the aisle; shelf levels 0.35 / 0.85 / 1.35 m. Also `checkout_1/2`, `staff_1/2`, `queue_start`, `selfcheck_1`, `aisle_1`-`4` + `board_aisle_1`-`4`, `trolley_spot`, `door`. |
| `props/<product>.glb` x 14 | `product:<name>` | 64-140 | coffee-beans, milk-carton, paper-cups, sugar-sack, syrup-bottle, pastry-box, shipping-boxes, packing-tape, bubble-wrap, paper-ream, ink-cartridges, cleaning-spray, fruit-crate, plain-carton. Packaging (and the fruit) is `swap_paint`; origin at the base centre. |
| `props/trolley.glb` | `extra:trolley` | 496 | Origin on the floor under the handle (back, +Y side); wheels `wheel_FL/FR/RL/RR`; `basket` marker on the basket floor. |
| `props/shopping-basket.glb` | `extra:shopping-basket` | 140 | Origin at the grip; `basket` marker inside. |
| `characters/supermarket-staff.glb` | `staff:supermarket` | 294 | Toy body; shirt, skin and hair are swap_*, trousers fixed dark. |
| `props/car-park-bay.glb` | `street:car-park-bay` | 94 | 2.5 x 5 m tile, tiles side by side along X. |
| `props/trolley-shelter.glb` | `street:trolley-shelter` | 424 | 3 x 1.5 m, open at the front; `trolley_spot` there; plain `sign_board`. |
| `props/dog.glb`, `umbrella`, `shopping-bag`, `coffee-cup` | `extra:<name>` | 96-292 | Round 4's extras, now exported. Dog legs `leg_FL/FR/RL/RR`; the others have their origin at the grip. |
