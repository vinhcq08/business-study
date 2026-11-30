# Brief, round 5: the supermarket and the new east district

The town is growing by one district to the east, and its main building is a **supermarket you can walk into and shop in**. Errands (the café's bean run first, then the other businesses) will send the player there with a random shopping list. This brief lists every model that needs, with the sizes and markers the game reads.

Follow `CLAUDE.md` for every rule not repeated here, and the quality bar in section 1 of `docs/model-tasks-4.md`: chunky silhouette, three layers of depth, bevels, base and top, three tones and one accent, readable at night.

**Before starting:** pull the latest `main` and **reinstall the Runway add-on** from `tools/blender/runway_town_exporter.py`. It has new roles for this round:

| In the add-on | Exported as | Used for |
| --- | --- | --- |
| Building → Town place you enter | `place:<file name>` | The supermarket outside |
| Interior → Interior: town place | `interior:<name>` (`supermarket-interior.glb` → `interior:supermarket`) | The supermarket inside |
| Prop → Shop product | `product:<file name>` | Goods on the shelves |
| Prop → People extra | `extra:<file name>` | The trolley and the basket |
| Person → Staff: supermarket | `staff:supermarket` | The cashier |

Places and their interiors may be up to 26 m wide and 12 m tall. Products must stay under 150 triangles.

## How the shopping will play (why the models are built this way)

- **A random shopping list each trip:** 4–6 items for your business (the café needs beans, milk, cups, sugar, syrup, pastries), with random amounts.
- **Shelves are shuffled each visit.** Products land on random shelf bays, so the player reads the aisle signs and searches. The interior therefore has many identical, numbered shelf bays, not shelves with products modelled in.
- **Brands:** each product comes in 2–3 brands (budget, standard, premium). The game colours the packaging through `swap_paint` and sets random prices and pack sizes, so the player compares price per unit.
- **Twists:** an item out of stock (pick a substitute), a bulk deal that may be a trap, a trolley that can only hold so much, a cash budget for the trip, a queue at the tills or a self-checkout.

So: **one model per product shape**, reused for every brand by colour, and **numbered empty shelf bays** in the interior.

## The new district (context)

The town today is a 3 × 3 grid of blocks. It grows one column east: three new blocks at x = 60. The supermarket stands on the middle one. Its front faces the town (west) across a small car park of 6 bays, with a trolley shelter by the door. The other two new blocks get neighbour buildings and houses already built. The game places everything; you only build the models, front facing −Y as always.

## Models, in order

Build the first of each group, show it from the game camera (behind and above at about 40°, about 15 m away) and the front, and **wait for approval** before the next. Commit each approved model as `CLAUDE.md` says.

### 1. Supermarket outside: `supermarket.glb` (Building → Town place, name `supermarket`)

- **Size:** 18 m wide × 12 m deep × about 7 m tall. One tall storey with a raised parapet.
- **Front:**
  - a wide glass shopfront (`pal_glass`) with **sliding entrance doors** (2.4 × 2.4 m) left of centre;
  - a deep canopy over the entrance and the trolley area;
  - a big name board across the parapet, a mesh named `sign_board`. The game paints the shop's name on it.
- **Character:** a fresh-food look. Coloured stripes or panels in one accent (`pal_mint_green` or `pal_coral`), fruit-crate stacks either side of the door, posters in the windows (plain coloured panels, no real brands), lights in `pal_glow` under the canopy.
- **Back and sides:** a loading bay with a roll-up door at the back, and plain side walls with trim.
- **Markers:**
  - `door` at the sliding doors, on the ground;
  - `sign` at the name board;
  - `trolley_spot` where the trolley shelter's front is (just right of the door);
  - `COL_body` box.
- **Budget:** 2,000 triangles, 8 materials.

### 2. Supermarket inside: `supermarket-interior.glb` (Interior → Interior: town place, name `supermarket-interior`)

The same 18 × 12 m footprint, seen from the front and above like the café's inside. `wall_front` and `ceiling` are separate objects; the game hides them.

**Layout, front (−Y) to back:**
- **Entrance (front left):** the sliding doors from the inside. `door` marker at floor level, and a `trolley_spot` row of 3 parked trolleys' worth of floor just inside.
- **Tills (front right):**
  - 2 staffed checkouts, each a counter with a belt and a till. Markers: `checkout_1` and `checkout_2` where the customer stands to pay; `staff_1` and `staff_2` where the cashiers stand; `queue_start` behind checkout 1.
  - 1 self-checkout kiosk, marker `selfcheck_1`.
- **Aisles (middle):** 4 double-sided shelf units, each about 1 m deep × 6 m long × **1.6 m tall** (low, so the camera sees over them), running front to back with 2 m aisles between.
  - Three shelf levels at **0.35 m, 0.85 m and 1.35 m**.
  - Price-tag strips on the shelf edges (a plain `pal_white` strip; the game draws prices).
  - An aisle sign hanging over each aisle: a flat plain panel mesh named `board_aisle_1` … `board_aisle_4` (the game paints the aisle name, for example "Coffee & tea"). Markers `aisle_1` … `aisle_4` at floor level in the middle of each aisle.
- **Chiller wall (back):** a long fridge along the back wall with glass doors and shelves inside (same three levels), lit in `pal_glow`.
- **Produce (front, between the entrance and aisle 1):** sloped crates.
- **Shelf bays: the important part.**
  - Every shelf is split into **bays 1.2 m wide**: each of the 4 units has 5 bays per side, the chiller 5, the produce crates 3.
  - Put an empty **`shelf_1` … `shelf_48`** at the front edge of each bay, at floor level, rotated so its −Y points out into the aisle (the way a shopper faces the bay). The game stacks the products on the three levels of that bay.
  - Leave the bays **empty**: no products modelled on the shelves.
- **Details for life:** floor tiles (`pal_stone` with a darker grid), a few hanging promo signs (plain panels), baskets stacked by the door, and a "Deals" stand at the end of one aisle (a bay too, numbered after the others).
- **Budget:** 5,000 triangles, 12 materials. Keep shelves as simple bevelled boxes and spend triangles on the tills, chiller and entrance.

### 3. Shop products: Prop → Shop product (one file each)

About **1.5 × real size** so they read from the camera. Base at Z = 0, origin at the base centre, front facing −Y. Each uses `swap_paint` for the packaging colour (the game colours each brand), `pal_white` for a label panel on the front, and at most one other material. Under 150 triangles.

| File | Shape | About (W × D × H m) | Used by |
| --- | --- | --- | --- |
| `coffee-beans` | Stand-up bag with a valve and folded top | 0.24 × 0.14 × 0.36 | Café |
| `milk-carton` | Gable-top carton | 0.14 × 0.14 × 0.36 | Café (chiller) |
| `paper-cups` | Stack of cups in a plastic sleeve, lying down | 0.40 × 0.14 × 0.14 | Café |
| `sugar-sack` | Paper sack with a folded top | 0.26 × 0.14 × 0.34 | Café |
| `syrup-bottle` | Tall bottle with a pump | 0.12 × 0.12 × 0.42 | Café |
| `pastry-box` | Flat box with a window on top | 0.34 × 0.26 × 0.12 | Café (chiller) |
| `shipping-boxes` | Flat-packed cardboard bundle with a strap | 0.50 × 0.08 × 0.40 | Online store |
| `packing-tape` | 3 tape rolls in shrink wrap | 0.30 × 0.10 × 0.12 | Online store |
| `bubble-wrap` | Standing roll | 0.24 × 0.24 × 0.50 | Online store |
| `paper-ream` | Ream of printer paper | 0.32 × 0.22 × 0.08 | Design studio |
| `ink-cartridges` | Blister pack on a card | 0.20 × 0.04 × 0.26 | Design studio |
| `cleaning-spray` | Trigger spray bottle | 0.12 × 0.08 × 0.34 | Every business |
| `fruit-crate` | Small crate of round fruit (low-poly spheres) | 0.50 × 0.36 × 0.26 | Produce bays |
| `plain-carton` | Plain branded carton | 0.30 × 0.24 × 0.24 | Your own idea |

Build `coffee-beans` first. After approval, build the rest in the same style.

### 4. Trolley and basket: Prop → People extra

- **`trolley`:**
  - **Shape:** a chunky shopping trolley, 0.65 × 1.0 × 1.05 m: a wire basket (thick bars, not thin wires), a child seat flap, and a bright handle in `pal_coral` or `pal_bright_blue`.
  - **Wheels:** four, named `wheel_FL` … `wheel_RR`, with origins at the axles.
  - **Origin:** on the floor under the middle of the handle (the player pushes it from there). Front facing −Y.
  - **Marker:** an empty `basket` at the middle of the basket floor, where the game stacks what you buy.
  - **Budget:** under 500 triangles.
- **`shopping-basket`:** a hand basket with two handles. Origin at the handle grip, like the other hand-held props. Marker `basket` inside. Under 200 triangles.

### 5. The cashier: Person → Staff: supermarket (`supermarket-staff`)

An adult in a shop uniform:
- a tabard or apron in the shop's accent colour over `swap_shirt`;
- a name badge;
- the usual separate parts (`head`, `body`, `arm_L`, `arm_R`, `leg_L`, `leg_R`), each with its origin at its joint.

### 6. Car park and trolley shelter: Prop → Street piece

- **`car-park-bay`:** a 5 × 2.5 m asphalt tile with white bay lines and a kerb stop, about 0.05 m high.
- **`trolley-shelter`:** a 3 × 1.5 m bay with a roof, side rails and a sign panel, with 3 nested trolleys modelled in as one simple mesh (not separate trolleys). Marker `trolley_spot` at its open end.

## Done when

- [ ] Each model passes the add-on's check with no errors, and looks right in `world/model-check.html`.
- [ ] Each is approved by the user from a game-camera render.
- [ ] The .blend is saved in `art/blender/`, the .glb is in `world/models/`, and `manifest.json` is updated.
- [ ] Each approved model is committed and pushed to `main`.

The game side (the new district, the walk-in supermarket, the random shopping lists) is built in the web game alongside this. Until a model arrives the game shows simple stand-ins, so nothing waits on the order above.
