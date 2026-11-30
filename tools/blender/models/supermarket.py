# supermarket (round 5, place:supermarket): the walk-in supermarket of the east district, 18 x 12 m, about 7 m tall.
# One tall storey: a cream box with a dark plinth, a wide glass shopfront set 30 cm behind white frames, sliding
# doors left of centre between mint pilasters, a mint band under the fascia, a raised parapet carrying a big
# lightbox name board (sign_board), a deep canopy with pal_glow lights over the doors and the trolley area,
# fruit-crate stacks either side of the door, plain coloured posters in the windows, a loading bay with a roll-up
# door at the back, and AC units on the roof.
new_model('supermarket')
W, D, H = 18.0, 12.0, 6.2
X, Y = W / 2, D / 2
YF = -Y                    # front face of the frames and fascia
YG = -Y + 0.3              # glass line, 30 cm in
CREAM, TRIM, ACC = 'pal_cream', 'pal_white', 'pal_mint_green'
DX0, DX1 = -5.7, -3.3      # sliding doors, 2.4 m wide, left of centre
GZ0, GZ1 = 0.4, 4.2        # shopfront glass

# --- the box: walls, plinth, mint band, cornice, side pilasters ---
body = [B((-X, YG, 0), (X, Y, H), CREAM, None),
        B((-X, YF, GZ1), (X, YG, H), CREAM, None),                                            # fascia over the glass
        B((-X - 0.05, YF - 0.05, 0), (X + 0.05, Y + 0.05, GZ0), 'pal_night', 'top'),          # plinth
        B((-X - 0.1, YF - 0.12, GZ1), (X + 0.1, Y + 0.1, GZ1 + 0.3), ACC, 'all'),             # mint band all round
        B((-X - 0.08, YF - 0.08, H - 0.2), (X + 0.08, Y + 0.08, H), TRIM, None)]              # cornice
for x in (-X, X):                                                                              # side pilasters
    s = -1 if x < 0 else 1
    for y in (-1.5, 2.5):
        body.append(B((x - 0.06 if s > 0 else x - 0.06, y - 0.25, GZ0), (x + 0.06, y + 0.25, GZ1), TRIM, None))
obj('walls', body)

# --- shopfront: glass, white frames, mint pilasters round the corners and the doors, posters ---
sf = [B((-X + 0.4, YG - 0.04, GZ0), (DX0 - 0.3, YG, GZ1), 'pal_glass', None),
      B((DX1 + 0.3, YG - 0.04, GZ0), (X - 0.4, YG, GZ1), 'pal_glass', None),
      B((DX0, YG - 0.02, 2.7), (DX1, YG, GZ1), 'pal_glass', None)]                            # transom over the doors
for x0, x1 in ((-X, -X + 0.4), (X - 0.4, X), (DX0 - 0.3, DX0), (DX1, DX1 + 0.3)):              # mint pilasters
    sf.append(B((x0, YF - 0.06, GZ0), (x1, YG, GZ1), ACC, 'vert'))
mulls = [-7.3] + [DX1 + 0.3 + i * (X - 0.4 - DX1 - 0.3) / 6 for i in range(1, 6)]
for x in mulls:                                                                                # mullions
    sf.append(B((x - 0.06, YF + 0.06, GZ0), (x + 0.06, YG, GZ1), TRIM, None))
for x0, x1 in ((-X + 0.4, DX0 - 0.3), (DX1 + 0.3, X - 0.4)):                                   # transom and sill
    sf += [B((x0, YF + 0.06, 2.65), (x1, YG, 2.77), TRIM, None),
           B((x0, YF - 0.04, GZ0), (x1, YG, GZ0 + 0.1), TRIM, 'top')]
posters = [(-8.2, -7.5, ACC), (-2.4, -1.4, 'pal_coral'), (0.3, 1.3, ACC), (5.2, 6.2, 'pal_coral'), (7.4, 8.3, ACC)]
for x0, x1, m in posters:                                                                      # plain posters in the glass
    sf += [B((x0, YG - 0.07, 1.0), (x1, YG - 0.04, 2.3), m, None),
           B((x0 + 0.12, YG - 0.08, 1.15), (x1 - 0.12, YG - 0.07, 1.6), TRIM, None)]
obj('shopfront', sf)

# --- sliding doors: two glass leaves in dark frames, parted, a motor box above, a mat ---
dr = [B((DX0, YG - 0.01, 0), (DX1, YG + 0.02, 2.7), 'pal_night', None),                       # dark lobby behind
      B((DX0 - 0.02, YF + 0.02, 2.4), (DX1 + 0.02, YG, 2.7), 'pal_night', None)]               # motor box
for x0, x1 in ((DX0 + 0.05, -4.65), (-4.35, DX1 - 0.05)):
    dr += [B((x0, YG - 0.14, 0.05), (x1, YG - 0.1, 2.38), 'pal_glass', None),
           B((x0, YG - 0.16, 0.0), (x1, YG - 0.08, 0.1), 'pal_night', None),
           B((x0, YG - 0.16, 2.3), (x1, YG - 0.08, 2.4), 'pal_night', None),
           B((x0, YG - 0.16, 0.0), (x0 + 0.08, YG - 0.08, 2.4), 'pal_night', None),
           B((x1 - 0.08, YG - 0.16, 0.0), (x1, YG - 0.08, 2.4), 'pal_night', None)]
dr.append(B((DX0 + 0.2, YF - 1.2, 0), (DX1 - 0.2, YF - 0.1, 0.03), 'pal_night', None))        # door mat
obj('doors', dr)

# --- raised parapet and the name board across it ---
top = parapet(-X, X, -Y, Y, H, h=0.5, t=0.25, wall=CREAM, cap=TRIM)
top += [B((-6.4, YF, H), (6.4, YF + 0.35, 7.45), CREAM, None),
        B((-6.5, YF - 0.06, 7.45), (6.5, YF + 0.41, 7.6), TRIM, 'all'),
        B((-X + 0.25, -Y + 0.25, H), (X - 0.25, Y - 0.25, H + 0.04), 'pal_night', None)]     # dark roof membrane
obj('parapet', top)
sign_board((-5.0, None, 4.75), (5.0, YF, 6.75), mat='pal_white', frame=ACC, mount='lightbox')

# --- canopy over the doors and the trolley area, lights underneath ---
CX0, CX1, CY0, CZ = -7.4, 1.4, YF - 3.0, 3.7
cn = [B((CX0, CY0, CZ), (CX1, YF, CZ + 0.25), TRIM, None),
      B((CX0 - 0.05, CY0 - 0.08, CZ - 0.12), (CX1 + 0.05, CY0 + 0.12, CZ + 0.4), ACC, 'all'),   # front fascia
      B((CX0 - 0.05, CY0, CZ - 0.12), (CX0 + 0.12, YF, CZ + 0.4), ACC, None),
      B((CX1 - 0.12, CY0, CZ - 0.12), (CX1 + 0.05, YF, CZ + 0.4), ACC, None)]
for x in (CX0 + 0.3, CX1 - 0.3):                                                                # posts on small feet
    cn += [B((x - 0.09, CY0 + 0.21, 0.12), (x + 0.09, CY0 + 0.39, CZ), 'pal_night', None),
           B((x - 0.16, CY0 + 0.14, 0), (x + 0.16, CY0 + 0.46, 0.12), 'pal_night', 'top')]
obj('canopy', cn)
obj('canopy_lights', [B((x - 0.45, YF - 2.0, CZ - 0.04), (x + 0.45, YF - 1.0, CZ), 'pal_glow', None)
                      for x in (-6.2, -4.5, -2.8, -0.6)])

# --- fruit crate stacks either side of the doors ---
def stack(xc):
    ps = []
    for dx, z, fruit in ((-0.33, 0, 'pal_coral'), (0.33, 0, ACC), (0.0, 0.36, 'pal_coral')):
        x = xc + dx
        y0, y1 = YF - 0.75, YF - 0.25
        ps += [B((x - 0.3, y0, z), (x + 0.3, y1, z + 0.32), 'pal_wood', 'vert'),
               _frustum(x, (y0 + y1) / 2, z + 0.32, z + 0.4, 0.54, 0.44, 0.36, 0.26, fruit)]
    return ps
obj('fruit_crates', stack(-7.0) + stack(-2.25))

# --- back: loading bay with a roll-up door, dock, bumpers and a lamp; a staff door ---
YB = Y
lb = [B((2.6, YB, 0), (7.4, YB + 1.4, 1.0), 'pal_night', 'top'),                                # dock
      B((3.0, YB - 0.02, 1.0), (7.0, YB + 0.06, 4.4), TRIM, None),                              # roll-up door
      B((2.8, YB, 1.0), (3.0, YB + 0.18, 4.6), 'pal_night', None), B((7.0, YB, 1.0), (7.2, YB + 0.18, 4.6), 'pal_night', None),
      B((2.8, YB, 4.4), (7.2, YB + 0.18, 4.75), 'pal_night', None),
      B((3.5, YB + 1.4, 0.3), (3.8, YB + 1.55, 0.8), 'pal_night', None), B((6.2, YB + 1.4, 0.3), (6.5, YB + 1.55, 0.8), 'pal_night', None),
      B((-4.0, YB - 0.02, 0.4), (-2.8, YB + 0.08, 2.6), 'pal_night', None),                     # staff door
      B((-4.12, YB, 2.6), (-2.68, YB + 0.14, 2.72), TRIM, None)]
for z in (1.6, 2.3, 3.0, 3.7):                                                                  # roll-up slats
    lb.append(B((3.0, YB + 0.06, z), (7.0, YB + 0.1, z + 0.06), 'pal_night', None))
lb += rot(lamp(5.0, YB, 4.9), 180, pivot=(5.0, YB, 0))                                          # lamp over the dock
obj('loading_bay', lb)

# --- roof: two AC units ---
obj('roof_units', [B((-6.0, 1.0, H), (-4.4, 2.6, H + 1.0), TRIM, 'all'), B((-5.8, 0.98, H + 0.2), (-4.6, 1.0, H + 0.8), 'pal_night', None),
                   B((3.0, 2.0, H), (4.6, 3.6, H + 1.0), TRIM, 'all'), B((3.2, 1.98, H + 0.2), (4.4, 2.0, H + 0.8), 'pal_night', None)])

marker('door', ((DX0 + DX1) / 2, YF, 0))
marker('trolley_spot', (-0.4, CY0 + 0.6, 0))          # the front of the trolley shelter, just right of the door
col_body((-X, -Y, 0), (X, Y, H + 0.5))
check('building', ('door', 'sign', 'trolley_spot', 'COL_body', 'sign_board'))
