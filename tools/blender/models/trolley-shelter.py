# trolley-shelter (round 5, street:trolley-shelter): a 3 x 1.5 m trolley bay open at the front (-Y).
# Dark posts and rails, a middle rail splitting it into two lanes, a mint roof with a plain sign_board panel on its
# front edge (the game may paint "Trolleys" on it), and a nest of 3 trolleys in the left lane modelled as one
# simple mesh (white baskets, coral handles facing the opening). 'trolley_spot' marks the open end.
new_model('trolley-shelter')
W, D, H = 3.0, 1.5, 2.2
X, Y = W / 2, D / 2
fr = []
for x in (-X, 0.0, X):                                                                       # posts at the back and front
    for y in (-Y, Y):
        if x == 0.0 and y == -Y:
            continue                                                                          # keep the lanes open
        fr.append(B((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, H), 'pal_night', 'vert'))
for x in (-X, X):                                                                            # side rails
    for z in (0.45, 0.9):
        fr.append(B((x - 0.03, -Y, z - 0.03), (x + 0.03, Y, z + 0.03), 'pal_night', None))
fr += [B((-0.03, -Y + 0.2, 0.67), (0.03, Y, 0.73), 'pal_night', None),                       # middle rail
       B((-X, Y - 0.03, 0.67), (X, Y + 0.03, 0.73), 'pal_night', None),                          # back rail
       B((-X - 0.15, -Y - 0.2, H), (X + 0.15, Y + 0.1, H + 0.12), 'pal_mint_green', 'all'),       # roof
       B((-1.08, -Y - 0.08, H + 0.12), (1.08, -Y + 0.02, H + 0.6), 'pal_mint_green', 'vert'),    # sign frame
       B((-0.08, -Y - 0.02, 0.0), (0.08, -Y + 0.12, 0.12), 'pal_white', 'top')]                 # lane nose
obj('shelter', fr)
obj('sign_board', [B((-1.0, -Y - 0.1, H + 0.18), (1.0, -Y - 0.08, H + 0.54), 'pal_white', None)])

ts = []                                                                                      # 3 nested trolleys, front first
for i, yh in enumerate((-0.25, -0.5, -0.75)):
    x = -0.75; y0, y1 = yh + 0.12, yh + 0.98
    ts += [_frustum(x, (y0 + y1) / 2, 0.45, 0.92, 0.5, (y1 - y0) * 0.9, 0.6, y1 - y0, 'pal_white'),
           B((x - 0.2, y0 + 0.05, 0.02), (x + 0.2, y1 - 0.1, 0.45), 'pal_night', None),
           B((x - 0.31, yh - 0.03, 0.98), (x + 0.31, yh + 0.03, 1.04), 'pal_coral', None)]
obj('trolley_nest', ts)
marker('trolley_spot', (0, -Y, 0))
check('prop', ('trolley_spot', 'sign_board'))
