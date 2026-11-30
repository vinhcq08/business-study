# car-park-bay (round 5, street:car-park-bay): one 2.5 x 5 m parking bay tile for the supermarket car park.
# An asphalt slab 5 cm thick with bevelled top edges, white bay lines on both sides and across the back, and a
# chunky yellow kerb stop near the back (+Y) end. Bays tile side by side along X; cars drive in from the front (-Y).
new_model('car-park-bay')
ps = [B((-1.25, -2.5, 0), (1.25, 2.5, 0.05), 'pal_asphalt', 'top')]
lz = 0.052
for x0, x1 in ((-1.25, -1.15), (1.15, 1.25)):                                              # side lines (shared with the next bay)
    ps.append(Q([(x0, -2.3, lz), (x1, -2.3, lz), (x1, 2.4, lz), (x0, 2.4, lz)], 'pal_white', (0, 0, 1)))
ps.append(Q([(-1.25, 2.3, lz), (1.25, 2.3, lz), (1.25, 2.4, lz), (-1.25, 2.4, lz)], 'pal_white', (0, 0, 1)))   # back line
ps.append(B((-0.85, 1.75, 0.05), (0.85, 1.95, 0.17), 'pal_sun_yellow', 'all'))             # kerb stop
for x in (-0.6, 0.6):                                                                        # its two fixing pins
    ps.append(B((x - 0.03, 1.82, 0.17), (x + 0.03, 1.88, 0.18), 'pal_asphalt', None))
obj('car-park-bay', ps)
check('prop')
