# shopping-basket (round 5, extra:shopping-basket): a coral hand basket with two handles that fold up and meet
# over the middle. Hand-held: the origin is at the grip (where the handles meet), so it hangs from a hand_L/hand_R;
# the body hangs 0.18-0.42 m below. Dark slots on the sides, a white rim, dark inside; 'basket' marker on its floor.
new_model('shopping-basket')
Z0, Z1 = -0.42, -0.18
ps = [_frustum(0, 0, Z0, Z1, 0.38, 0.26, 0.46, 0.32, 'pal_coral'),
      Q([(-0.22, -0.15, Z1 + 0.002), (0.22, -0.15, Z1 + 0.002), (0.22, 0.15, Z1 + 0.002), (-0.22, 0.15, Z1 + 0.002)], 'pal_night', (0, 0, 1))]
r = 0.025
ps += [B((-0.24, -0.17, Z1 - r), (0.24, -0.15, Z1 + r), 'pal_white', None), B((-0.24, 0.15, Z1 - r), (0.24, 0.17, Z1 + r), 'pal_white', None),
       B((-0.24, -0.15, Z1 - r), (-0.22, 0.15, Z1 + r), 'pal_white', None), B((0.22, -0.15, Z1 - r), (0.24, 0.15, Z1 + r), 'pal_white', None)]
for x0, x1 in ((-0.15, -0.03), (0.03, 0.15)):                                              # slots on the front and back
    ps.append(Q([(x0, -0.148, -0.33), (x1, -0.148, -0.33), (x1, -0.156, -0.24), (x0, -0.156, -0.24)], 'pal_night'))
    ps.append(Q([(x1, 0.148, -0.33), (x0, 0.148, -0.33), (x0, 0.156, -0.24), (x1, 0.156, -0.24)], 'pal_night', (0, 1, 0)))
for s in (-1, 1):                                                                          # the two handles, folded up
    y0, y1 = s * 0.16, s * 0.015
    ps += [Rod((-0.13, y0, Z1), (-0.06, y1, 0.0), 0.025, 'pal_night'),
           Rod((-0.06, y1, 0.0), (0.06, y1, 0.0), 0.03, 'pal_night'),
           Rod((0.06, y1, 0.0), (0.13, y0, Z1), 0.025, 'pal_night')]
obj('shopping-basket', ps)
marker('basket', (0, 0, Z0 + 0.01))
check('prop', ('basket',))
