# supermarket-interior (round 5, interior:supermarket): the inside of the supermarket, 18 x 12 m, ceiling 4.2 m.
# Front (-Y) to back: entrance (front left) with baskets, a floor bay for 3 trolleys and a stepped produce stand;
# two staffed checkouts and a self-checkout (front right); four low double-sided shelf units (1 x 6 m, 1.6 m tall,
# shelves at 0.35 / 0.85 / 1.35 m) with 2 m aisles and a hanging plain board over each aisle; a lit chiller along
# the back wall. Shelves are EMPTY: the game fills them. Every 1.2 m bay has an empty shelf_N at its front edge,
# on the floor, turned so its -Y points out into the aisle:
#   shelf_1-40  the four units (unit u: left side 10u-9 .. 10u-5 front to back, right side 10u-4 .. 10u)
#   shelf_41-45 the chiller (left to right), shelf_46-48 the produce stand (left to right), shelf_49 the Deals stand.
new_model('supermarket-interior')
W, D, Hh, T = 18.0, 12.0, 4.2, 0.2
X, Y = W / 2, D / 2
XI, YI = X - T, Y - T                   # inner faces of the walls
ACC = 'pal_mint_green'
LEVELS = (0.35, 0.85, 1.35)
n_shelf = [0]
def bay(x, y, face):
    n_shelf[0] += 1
    slot('shelf_%d' % n_shelf[0], (x, y, 0), face=face)

# --- floor: stone tiles with a darker grid ---
fl = [B((-X, -Y, -0.04), (X, Y, 0.0), 'pal_stone', None)]
for i in range(-5, 6):
    x = i * 1.5
    fl.append(Q([(x - 0.015, -YI, 0.003), (x + 0.015, -YI, 0.003), (x + 0.015, YI, 0.003), (x - 0.015, YI, 0.003)], 'pal_asphalt', (0, 0, 1)))
for j in range(-3, 4):
    y = j * 1.5
    fl.append(Q([(-XI, y - 0.015, 0.003), (XI, y - 0.015, 0.003), (XI, y + 0.015, 0.003), (-XI, y + 0.015, 0.003)], 'pal_asphalt', (0, 0, 1)))
# trolley bay outline (3 trolleys) just inside the doors, and the entrance mat
for (a, b) in (((-3.0, -5.7), (-0.8, -5.62)), ((-3.0, -4.38), (-0.8, -4.3)), ((-3.0, -5.7), (-2.92, -4.3)), ((-0.88, -5.7), (-0.8, -4.3))):
    fl.append(Q([(a[0], a[1], 0.005), (b[0], a[1], 0.005), (b[0], b[1], 0.005), (a[0], b[1], 0.005)], 'pal_white', (0, 0, 1)))
fl.append(B((-5.5, -YI, 0), (-3.5, -YI + 1.2, 0.02), 'pal_asphalt', None))
obj('floor', fl)

# --- walls: cream with a mint dado band; back wall has a staff door ---
walls = wall_x(-X, X, YI, Y, Hh, [(5.0, 6.2, 0, 2.3, 'door')], 'pal_cream')
walls += side_wall('L', W, D, Hh, T, [], 'pal_cream')
walls += side_wall('R', W, D, Hh, T, [], 'pal_cream')
walls += [B((-XI, YI - 0.04, 0), (5.0, YI, 1.0), ACC, None), B((6.2, YI - 0.04, 0), (XI, YI, 1.0), ACC, None),
          B((-XI, -YI, 0), (-XI + 0.04, YI, 1.0), ACC, None), B((XI - 0.04, -YI, 0), (XI, YI, 1.0), ACC, None),
          B((5.05, YI - 0.05, 0), (6.15, YI - 0.01, 2.25), 'pal_night', None),                      # staff door
          B((4.92, YI - 0.08, 2.25), (6.28, YI, 2.37), 'pal_white', None),
          B((4.92, YI - 0.08, 0), (5.02, YI, 2.25), 'pal_white', None), B((6.18, YI - 0.08, 0), (6.28, YI, 2.25), 'pal_white', None)]
obj('walls', walls)

# --- front wall (the game hides it): glass shopfront and the sliding doors seen from inside ---
DX0, DX1 = -5.7, -3.3
fw = wall_x(-X, X, -Y, -YI, Hh, [(-8.4, -6.0, 0.4, 3.6, 'win'), (DX0, DX1, 0, 2.4, 'door'), (-3.0, 2.6, 0.4, 3.6, 'win'),
                                  (2.9, 8.4, 0.4, 3.6, 'win')], 'pal_cream')
for x0, x1 in ((DX0 + 0.05, -4.65), (-4.35, DX1 - 0.05)):
    fw += [B((x0, -YI + 0.02, 0.05), (x1, -YI + 0.06, 2.35), 'pal_glass', None),
           B((x0, -YI, 0), (x1, -YI + 0.08, 0.1), 'pal_night', None), B((x0, -YI, 2.3), (x1, -YI + 0.08, 2.4), 'pal_night', None)]
fw.append(B((DX0 - 0.05, -YI, 2.4), (DX1 + 0.05, -YI + 0.25, 2.7), 'pal_night', None))         # door motor box
obj('wall_front', fw)
ceil = [B((-X, -Y, Hh), (X, Y, Hh + 0.1), 'pal_white', None)]
for ax in (-6.6, -3.6, -0.6, 2.4, 5.9):                    # light strips in the ceiling (hidden with it in the dollhouse view)
    ceil.append(B((ax - 0.1, -2.0, Hh - 0.04), (ax + 0.1, 3.0, Hh), 'pal_glow', None))
obj('ceiling', ceil)

# --- four double-sided shelf units, 1 m deep x 6 m long x 1.6 m tall ---
UY0, UY1 = -2.5, 3.5
UNITS = (-5.1, -2.1, 0.9, 3.9)
for u, cx in enumerate(UNITS, start=1):
    x0, x1 = cx - 0.5, cx + 0.5
    ps = [B((x0 + 0.04, UY0 + 0.05, 0), (x1 - 0.04, UY1 - 0.05, 0.12), 'pal_night', None),          # kick plinth
          B((cx - 0.04, UY0 + 0.05, 0.12), (cx + 0.04, UY1 - 0.05, 1.55), 'pal_white', None),        # spine
          B((cx - 0.1, UY0 + 0.03, 1.5), (cx + 0.1, UY1 - 0.03, 1.6), ACC, 'top')]                   # narrow mint ridge, so the camera sees the shelves
    for y0, y1 in ((UY0 - 0.05, UY0 + 0.05), (UY1 - 0.05, UY1 + 0.05)):                             # mint end panels
        ps.append(B((x0 - 0.03, y0, 0), (x1 + 0.03, y1, 1.62), ACC, 'vert'))
    for xa, xb, xs in ((x0, cx - 0.04, x0), (cx + 0.04, x1, x1 - 0.03)):
        for z in LEVELS:
            ps += [B((xa, UY0 + 0.05, z - 0.04), (xb, UY1 - 0.05, z), 'pal_stone', None),             # shelf
                   B((xs, UY0 + 0.05, z - 0.1), (xs + 0.03, UY1 - 0.05, z), 'pal_white', None)]       # price-tag strip
        for k in range(1, 5):                                                                        # bay dividers
            y = UY0 + 1.2 * k
            ps.append(B((xa, y - 0.015, 0.12), (xb, y + 0.015, 1.55), 'pal_white', None))
    obj('shelf_unit_%d' % u, ps)
for u, cx in enumerate(UNITS, start=1):                    # bays: left side faces -X, right side faces +X
    for j in range(5):
        bay(cx - 0.5, UY0 + 0.6 + 1.2 * j, -90)
    for j in range(5):
        bay(cx + 0.5, UY0 + 0.6 + 1.2 * j, 90)

# --- aisles: a plain hanging board over the middle of each, and a floor marker ---
AISLES = (-6.6, -3.6, -0.6, 2.4)
frames = []
for i, ax in enumerate(AISLES, start=1):
    obj('board_aisle_%d' % i, [B((ax - 0.8, 0.46, 2.6), (ax + 0.8, 0.5, 3.1), 'pal_white', None)])
    frames += [B((ax - 0.88, 0.5, 2.52), (ax + 0.88, 0.58, 3.18), ACC, 'all')]
    frames += [B((x - 0.015, 0.52, 3.18), (x + 0.015, 0.55, Hh), 'pal_night', None) for x in (ax - 0.6, ax + 0.6)]
    slot('aisle_%d' % i, (ax, 0.5, 0))
obj('aisle_sign_frames', frames)

# --- chiller along the back wall: lit inside, shelves at the same three levels, open door frames ---
CX0, CX1, CY0, CY1 = -7.6, -1.6, 5.1, YI
ch = [B((CX0, CY0, 0), (CX1, CY1, 0.15), 'pal_night', None),
      B((CX0, CY1 - 0.06, 0.15), (CX1, CY1, 2.0), 'pal_glow', None),                                # lit back
      B((CX0 - 0.1, CY0 - 0.05, 2.0), (CX1 + 0.1, CY1, 2.55), 'pal_white', 'all'),                    # header
      B((CX0 - 0.1, CY0 - 0.08, 2.1), (CX1 + 0.1, CY0 - 0.04, 2.35), ACC, None),
      B((CX0 - 0.1, CY0 - 0.05, 0), (CX0, CY1, 2.0), 'pal_white', None), B((CX1, CY0 - 0.05, 0), (CX1 + 0.1, CY1, 2.0), 'pal_white', None)]
for z in LEVELS:
    ch += [B((CX0, CY0 + 0.05, z - 0.04), (CX1, CY1 - 0.06, z), 'pal_white', None),
           B((CX0, CY0 + 0.03, z - 0.1), (CX1, CY0 + 0.06, z), 'pal_white', None)]
for k in range(6):                                                                                  # door frames
    x = CX0 + 1.2 * k
    ch.append(B((x - 0.04, CY0 - 0.04, 0.15), (x + 0.04, CY0 + 0.02, 2.0), 'pal_night', None))
for k in range(5):
    x = CX0 + 0.6 + 1.2 * k
    ch += [B((x - 0.56, CY0 - 0.04, 1.92), (x + 0.56, CY0 + 0.02, 2.0), 'pal_night', None),
           B((x + 0.4, CY0 - 0.1, 0.8), (x + 0.45, CY0 - 0.04, 1.5), 'pal_white', None),               # handle
           B((x - 0.56, CY0 - 0.03, 1.8), (x + 0.56, CY0 + 0.0, 1.92), 'pal_glass', None)]             # glass top strip
    bay(x, CY0 - 0.04, 0)
obj('chiller', ch)

# --- produce stand: three stepped, sloped wooden tiers (front, between the entrance and aisle 1) ---
PX0, PX1, PY0 = -8.6, -5.0, -4.3
pr = []
for i, z in enumerate(LEVELS):
    y0 = PY0 + 0.3 * i
    pr.append(P([(y0, 0), (PY0 + 0.9, 0), (PY0 + 0.9, z + 0.04), (y0, z - 0.04)], 'x', PX0, PX1, 'pal_wood'))
    pr.append(B((PX0, y0 - 0.03, z - 0.12), (PX1, y0, z - 0.02), 'pal_white', None))                  # price strip
for k in range(4):
    x = PX0 + 1.2 * k
    pr.append(B((x - 0.03, PY0 - 0.03, 0), (x + 0.03, PY0 + 0.93, 1.45), 'pal_wood', None))
pr.append(B((PX0, PY0 + 0.9, 0), (PX1, PY0 + 0.96, 1.7), ACC, 'top'))                               # back board
obj('produce_stand', pr)
for k in range(3):
    bay(PX0 + 0.6 + 1.2 * k, PY0 - 0.03, 0)

# --- Deals stand: an end cap on the front of unit 2 (a bay too, numbered after the others) ---
dx = UNITS[1]
dl = [B((dx - 0.6, UY0 - 0.65, 0), (dx + 0.6, UY0 - 0.05, 0.12), 'pal_night', None),
      B((dx - 0.6, UY0 - 0.15, 0.12), (dx + 0.6, UY0 - 0.05, 1.9), 'pal_coral', 'vert'),
      B((dx - 0.6, UY0 - 0.65, 0.12), (dx - 0.52, UY0 - 0.05, 1.5), 'pal_coral', None),
      B((dx + 0.52, UY0 - 0.65, 0.12), (dx + 0.6, UY0 - 0.05, 1.5), 'pal_coral', None)]
for z in LEVELS:
    dl += [B((dx - 0.52, UY0 - 0.65, z - 0.04), (dx + 0.52, UY0 - 0.15, z), 'pal_stone', None),
           B((dx - 0.52, UY0 - 0.68, z - 0.1), (dx + 0.52, UY0 - 0.65, z), 'pal_white', None)]
dl.append(B((dx - 0.5, UY0 - 0.17, 1.95), (dx + 0.5, UY0 - 0.07, 2.4), 'pal_coral', 'all'))          # deals header
obj('deals_stand', dl)
bay(dx, UY0 - 0.68, 0)

# --- checkouts: two staffed tills (front right) ---
tl = []
for i, lx in enumerate((2.8, 5.4), start=1):
    c0, c1 = lx + 1.0, lx + 1.8                       # counter x; the lane is lx..c0, the cashier stands at c1..
    tl += [B((c0, -5.0, 0), (c1, -3.0, 0.12), 'pal_night', None),
           B((c0, -5.0, 0.12), (c1, -3.0, 0.88), 'pal_white', 'vert'),
           B((c0 - 0.03, -4.95, 0.25), (c0, -3.05, 0.75), ACC, None),                               # mint lane panel
           B((c0 - 0.02, -5.02, 0.88), (c1 + 0.02, -2.98, 0.92), 'pal_white', None),
           B((c0 + 0.08, -4.0, 0.92), (c1 - 0.08, -3.05, 0.95), 'pal_night', None),                 # belt
           B((c0 - 0.02, -4.95, 0.92), (c1 + 0.02, -4.85, 1.0), 'pal_white', None),                 # bagging lip
           B((c1 - 0.32, -4.45, 0.92), (c1 - 0.05, -4.15, 1.05), 'pal_night', 'all'),               # till
           P([(-4.42, 1.05), (-4.18, 1.05), (-4.22, 1.35), (-4.38, 1.35)], 'x', c1 - 0.22, c1 - 0.14, 'pal_night'),
           B((c1 - 0.25, -4.38, 1.1), (c1 - 0.23, -4.22, 1.32), 'pal_glow', None),                   # screen faces the cashier
           B((c0 + 0.06, -4.6, 0.92), (c0 + 0.2, -4.5, 1.1), 'pal_night', None),                    # card reader
           B((c0 + 0.37, -3.1, 0.92), (c0 + 0.43, -3.04, 2.3), 'pal_night', None),                  # lane light pole
           B((c0 + 0.25, -3.15, 2.3), (c0 + 0.55, -2.99, 2.6), 'pal_glow', 'all')]
    slot('checkout_%d' % i, (lx + 0.5, -4.2, 0), face=90)
    slot('staff_%d' % i, (c1 + 0.4, -4.4, 0), face=-90)
slot('queue_start', (3.3, -2.3, 0), face=0)
# self-checkout kiosk
tl += [B((0.6, -5.2, 0), (1.4, -4.6, 0.85), 'pal_white', 'vert'),
       B((0.55, -5.25, 0.85), (1.45, -4.55, 0.9), ACC, None),
       B((0.7, -4.85, 0.9), (1.3, -4.6, 0.93), 'pal_night', None),                                    # scanner bed
       P([(-5.15, 0.9), (-4.95, 0.9), (-5.0, 1.45), (-5.15, 1.45)], 'x', 0.7, 1.3, 'pal_night'),
       P([(-4.97, 0.97), (-4.94, 0.97), (-4.99, 1.4), (-5.02, 1.4)], 'x', 0.75, 1.25, 'pal_glow'),    # screen
       B((0.97, -5.2, 1.45), (1.03, -5.14, 2.3), 'pal_night', None),
       B((0.75, -5.24, 2.3), (1.25, -5.1, 2.6), ACC, 'all')]
slot('selfcheck_1', (1.0, -4.1, 0), face=0)
obj('checkouts', tl)

# --- baskets stacked by the doors ---
bk = [B((-6.75, -5.65, 0), (-6.05, -5.15, 0.06), 'pal_night', None)]
for i in range(4):
    z = 0.06 + 0.12 * i
    bk.append(_frustum(-6.4, -5.4, z, z + 0.3, 0.5, 0.36, 0.6, 0.44, 'pal_coral'))
obj('baskets', bk)
slot('trolley_spot', (-1.9, -5.0, 0), face=0)
marker('door', ((DX0 + DX1) / 2, -YI, 0))

# --- hanging promo signs and light strips over the aisles ---
pm = []
for x, y in ((-2.1, -3.0), (6.8, -2.0), (-6.6, 4.4)):
    pm += [B((x - 0.5, y - 0.02, 3.0), (x + 0.5, y + 0.02, 3.5), 'pal_coral', 'all'),
           B((x - 0.01, y - 0.01, 3.5), (x + 0.01, y + 0.01, Hh), 'pal_night', None)]
obj('promo_signs', pm)

check('interior', ('door', 'wall_front', 'ceiling', 'checkout_1', 'checkout_2', 'staff_1', 'staff_2', 'queue_start',
                   'selfcheck_1', 'trolley_spot') + tuple('aisle_%d' % i for i in range(1, 5))
      + tuple('board_aisle_%d' % i for i in range(1, 5)) + tuple('shelf_%d' % i for i in range(1, 50)))
print('shelf bays:', n_shelf[0])
