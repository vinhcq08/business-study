# Review: round 5 (docs/model-tasks-5.md)

Round 4's review is in `docs/round4/REVIEW-round4.md`.

## Summary

Everything in `docs/model-tasks-5.md` is built, checked and exported: 25 models (14 of them products), with no errors from the add-on. Built from the brief because you were away (no reference images). Nothing waited for approval, and no git was run.

- **Supermarket outside** (1,960 tris) and **inside** (3,752 tris, 49 empty shelf bays, tills, self-checkout, chiller, produce).
- **14 shop products** (64-140 tris each, packaging in `swap_paint`), **trolley** and **shopping basket**, the **cashier**, the **car-park bay** and the **trolley shelter**.
- Round 4's dog, umbrella, shopping bag and coffee cup are now exported too, as `extra:<name>`.
- `world/models/manifest.json` now lists 126 models. Pictures are in `review/`, with contact sheets `review/audit/r5-supermarket.png` and `review/audit/r5-products.png`.
- **Needs a decision:** the drafts listed under "Ready for review", and the points under "Decisions to confirm" (the 49th bay, aisle numbering, the chiller without glass panes).
- Your open Blender was never used for building (only the add-on reinstall), and it did not crash.
## Files to upload

This folder is not a git repository, so nothing was committed. Upload these (leave out `*.blend1`):
- **Docs and add-on:** `CLAUDE.md`, `docs/model-tasks-5.md` and `docs/model-tasks-4.md` (copied in from Downloads), `tools/blender/runway_town_exporter.py`.
- **Models:** `world/models/manifest.json`, `world/models/buildings/supermarket.glb`, `world/models/interiors/supermarket-interior.glb`, `world/models/characters/supermarket-staff.glb`, and in `world/models/props/`: the 14 products (`coffee-beans`, `milk-carton`, `paper-cups`, `sugar-sack`, `syrup-bottle`, `pastry-box`, `shipping-boxes`, `packing-tape`, `bubble-wrap`, `paper-ream`, `ink-cartridges`, `cleaning-spray`, `fruit-crate`, `plain-carton`), `trolley`, `shopping-basket`, `car-park-bay`, `trolley-shelter`, `dog`, `umbrella`, `shopping-bag`, `coffee-cup` (all `.glb`).
- **Sources:** the matching `art/blender/<name>.blend` for every model above (25 files).
- **Build tools:** `tools/blender/run_bg.py` (new), `run_model.py`, `runway_build_helpers.py`, and in `tools/blender/models/`: `supermarket.py`, `supermarket-interior.py`, `products.py`, `trolley.py`, `shopping-basket.py`, `supermarket-staff.py`, `car-park-bay.py`, `trolley-shelter.py`.
- **Report and logs:** `docs/models-report.md`, plus `PROGRESS.md` and `REVIEW.md` if you want the log. `docs/round4/` holds round 4's CLAUDE.md, PROGRESS, REVIEW and add-on.
- **Optional:** the round-5 pictures in `review/` and `review/audit/r5-*.png`.
## Ready for review

You were away, so nothing waited for approval. Each group's first model is a draft, and the rest of its group copies its look. Pictures are `review/<name>-front.png` and `review/<name>-game.png`.
- `supermarket`: the outside look (mint accent, glass front, canopy).
- `supermarket-interior`: the layout and the 49 bays.
- `coffee-beans`: the product style. The other 13 products follow it, so changing it means rebuilding all 14 (one script).
- `trolley`, `shopping-basket`, `supermarket-staff`, `car-park-bay`, `trolley-shelter`: one each.
## Decisions to confirm

- **Built in a background Blender, not your open one.** You asked that Blender must not crash, so every model is built, checked and exported by a separate background Blender (`tools/blender/run_bg.py`). Your open Blender only had the add-on reinstalled. Open any `art/blender/<name>.blend` to look at a model.
- **No reference images.** You were away, so every model follows the brief's description ("use the brief").
- **A 49th bay.** The brief asks for 48 bays and also says the Deals stand is "a bay too, numbered after the others", so the Deals end cap is `shelf_49`.
- **Aisle numbering.** Four units have five walkways beside them. `aisle_1` is left of unit 1 and `aisle_2`-`4` are between the units; the wider walkway right of unit 4 (in front of the tills) has no board.
- **Chiller without glass panes.** The doors are dark frames with a glass strip at the top, so products in the chiller can be seen.
- **No git.** This folder is not a git repository, so nothing was pulled, committed or pushed. The round-5 files came from your Downloads folder.

## Problems

None that stopped the work, and the open Blender did not crash. Small fixes along the way: the interior floor sat 5 cm below Z = 0 (the add-on allows up to 5 cm; it is now 4 cm). The trolley (544), cashier (358) and fruit crate (152) were trimmed under budget. The packing tape, ink cartridges and fruit crate dropped a second extra material to meet the brief's one-other-material rule.

## Model log

### 1. supermarket (Town place, `place:supermarket`): draft for approval
- 18 x 12 m, 7.6 m to the top of the raised parapet; canopy reaches 3 m out over the doors and the trolley area. 1,960 triangles, 8 materials (cream, white, mint accent, glass, glow, night, wood, coral).
- Front: glass shopfront set 30 cm behind white frames, sliding doors (2.4 x 2.4 m) left of centre between mint pilasters, mint band under the fascia, a 10 x 2 m lightbox name board (`sign_board`, mint frame), plain coral and mint posters in the glass, two fruit-crate stacks by the doors, four `pal_glow` lights under the canopy.
- Back: loading dock with a slatted roll-up door, bumpers and a lamp, plus a staff door. Roof: dark membrane, parapet and two AC units.
- Markers: `door`, `sign`, `trolley_spot` (under the canopy, just right of the doors), `COL_body`. Add-on check: no errors, no warnings.
- Look at: the roof is pal_night because all 8 materials were in use; the canopy shifts the model's centre 1.5 m forward (within the check's tolerance).

### 2. supermarket-interior (Interior: town place, `interior:supermarket`): draft for approval
- 18 x 12 m, ceiling 4.2 m. 3,752 triangles, 10 materials. `wall_front` (glass shopfront and sliding doors from inside) and `ceiling` (with the light strips) are separate.
- Layout, front to back: entrance front left with a basket stack, a floor-marked bay for 3 trolleys (`trolley_spot`) and a stepped produce stand; two staffed checkouts (belt, till with a lit screen, card reader, lit lane number) and a self-checkout kiosk front right; four double-sided shelf units (1 x 6 m, 1.6 m tall, shelves at 0.35 / 0.85 / 1.35 m, white price-tag strips, mint end panels); a plain `board_aisle_1`-`4` over each aisle; a lit chiller along the back wall.
- **Shelf bays: 49 empty markers, all on the floor at the front edge of a 1.2 m bay, -Y facing the aisle.** `shelf_1`-`40` the units (unit u: left side 10u-9 to 10u-5 front to back, right side 10u-4 to 10u), `shelf_41`-`45` the chiller, `shelf_46`-`48` the produce stand, `shelf_49` the Deals end cap on unit 2.
- Other markers: `door`, `checkout_1`/`_2` (customer, facing the counter), `staff_1`/`_2` (cashier), `queue_start`, `selfcheck_1`, `aisle_1`-`4`.
- Check: no errors; one warning, "No station_* markers": the brief lists none for the supermarket.
- Look at: the shelf units have only a narrow mint ridge on top, so the camera sees into the shelves. The chiller doors are frames without glass panes, so the products the game puts inside stay visible.

### 3. Shop products (Shop product, `product:<name>`): `coffee-beans` is the draft, the other 13 copy its style
All 14 are built by one script, `tools/blender/models/products.py`, at about 1.5 x real size. Each uses `swap_paint` for the packaging, a `pal_white` label panel on the front and at most one other material, and stays under 150 triangles. Contact sheet: `review/audit/r5-products.png`.

| File | Triangles | Other material | Notes |
| --- | --- | --- | --- |
| coffee-beans | 96 | night | bag that narrows to the top, rolled top, valve, a bean on the label |
| milk-carton | 92 | clear blue | gable top with a sealed fin, cap on the slope, a milk drop on the label |
| paper-cups | 108 | night | cup stack lying down in a sleeve, white cup ends |
| sugar-sack | 76 | night | folded top with a stitched seam |
| syrup-bottle | 132 | night | eight-sided bottle with a pump |
| pastry-box | 64 | glass | window in the lid |
| shipping-boxes | 80 | night | flat-packed bundle with straps round and over |
| packing-tape | 120 | night | three rolls (dark cores) on a white card with a coloured wrap band |
| bubble-wrap | 100 | glass | clear roll with coloured end bands |
| paper-ream | 76 | night | white paper edges at the ends |
| ink-cartridges | 64 | glass | blister on a backing card with a foot so it stands |
| cleaning-spray | 88 | night | white trigger head, nozzle facing the front |
| fruit-crate | 140 | wood | five round fruit in `swap_paint`, so one model is apples, oranges or lemons |
| plain-carton | 64 | night | tape across the flaps |

- Look at: the review pictures for products are framed close (same 40 degree angle), because at 15 m they are a few pixels.

### 4. trolley and shopping-basket (People extra, `extra:<name>`): drafts
- **trolley**: 0.65 x 1.0 x 1.05 m, 496 triangles, 3 materials. Thick white bars for the basket, a coral handle and a coral child-seat flap folded up at the back, a dark chassis with a lower tray, and four caster wheels `wheel_FL`/`FR`/`RL`/`RR` with their origins at the axles (left is -X, as for the round 4 vehicles). The origin is on the floor under the middle of the handle; the `basket` marker is in the middle of the basket floor.
- **shopping-basket**: 140 triangles. A coral basket that narrows to the bottom, white rim, dark inside, dark slots, and two handles folded up to meet over the middle. The origin is at the grip; the body hangs 0.18-0.42 m below it; `basket` marker on its floor.
- Look at: the trolley was cut from 544 to 496 triangles by dropping two side posts and the front rail; it still reads as a wire basket.

### 5. supermarket-staff (Staff: supermarket): draft
- The cashier on the toy body used by the other staff. A mint tabard (front and back panels) over `swap_shirt`, a white name badge, dark uniform trousers, short hair in `swap_hair`. 294 triangles, 6 materials.
- Look at: the trousers are `pal_night`, not `swap_pants`, to stay within 6 materials (shirt, skin and hair still vary). Shoulder straps and a name line on the badge were dropped to get under 300 triangles.

### 6. car-park-bay and trolley-shelter (Street piece, `street:<name>`): drafts
- **car-park-bay**: one 2.5 x 5 m bay, 94 triangles. Asphalt slab 5 cm thick, white side and back lines, a chunky yellow kerb stop near the back. The kerb stop is 17 cm tall, which also keeps it above the add-on's 10 cm minimum height for props. Check warning: the footprint is wider than 4 m. That is expected for a parking bay, and the round 4 road tiles get the same warning.
- **trolley-shelter**: 3 x 1.5 m, 424 triangles, 4 materials. Dark posts and rails, a middle rail making two lanes, a mint roof with a plain `sign_board` panel on its front edge, and a nest of 3 trolleys (one mesh) in the left lane, handles facing the opening. `trolley_spot` is at the open front.

### 7. Round 4's people extras, now exported (`extra:<name>`)
- `dog` (292 tris), `umbrella` (112), `shopping-bag` (116), `coffee-cup` (96). Rebuilt unchanged from their round 4 scripts and exported as type Prop with the new People extra role. The add-on now accepts the dog's four legs and the hand-held props' grip origins.
