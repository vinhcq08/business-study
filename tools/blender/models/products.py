# Shop products (round 5, product:<name>): one model per product shape, reused for every brand by colour.
# About 1.5 x real size, base at Z = 0, origin at the base centre, front facing -Y. Packaging is swap_paint (the
# game colours each brand), a pal_white label panel on the front, and at most one other material. Under 150 triangles.
# Builds the names in ONLY (set by run_model.py).
PAINT, LABEL = 'swap_paint', 'pal_white'

def coffee_beans():
    # stand-up bag: a body that narrows to the top, a rolled-down top with a dark band, a one-way valve and a bean on the label
    ps = [_frustum(0, 0, 0, 0.28, 0.24, 0.14, 0.23, 0.09, PAINT),
          B((-0.115, -0.045, 0.28), (0.115, 0.045, 0.33), PAINT, 'vert'),
          B((-0.118, -0.048, 0.33), (0.118, 0.048, 0.36), 'pal_night', 'top'),                   # rolled top
          B((-0.075, -0.068, 0.06), (0.075, -0.06, 0.19), LABEL, None),                          # label
          B((-0.025, -0.071, 0.1), (0.025, -0.067, 0.15), 'pal_night', None),                     # bean on the label
          Cy('y', (0, 0.235), 0.02, -0.068, -0.056, 'pal_night', n=6)]                           # valve
    obj('coffee-beans', ps)

def milk_carton():
    ps = [B((-0.07, -0.07, 0), (0.07, 0.07, 0.28), PAINT, 'vert'),
          P([(-0.07, 0.28), (0.07, 0.28), (0.0, 0.335)], 'x', -0.07, 0.07, PAINT),              # gable top
          B((-0.07, -0.008, 0.33), (0.07, 0.008, 0.36), PAINT, None),                             # sealed fin
          B((-0.055, -0.073, 0.05), (0.055, -0.068, 0.22), LABEL, None),
          B((-0.02, -0.075, 0.11), (0.02, -0.072, 0.17), 'pal_clear_blue', None),                 # milk drop
          Cy('z', (0.03, -0.035), 0.018, 0.29, 0.325, 'pal_clear_blue', n=6)]                     # cap on the slope
    obj('milk-carton', ps)

def paper_cups():
    # a stack of cups lying down in a coloured sleeve, white cup ends showing
    ps = [Cy('x', (0, 0.07), 0.07, -0.16, 0.16, PAINT, n=8),
          Cy('x', (0, 0.07), 0.062, -0.2, -0.16, LABEL, n=8),
          Cy('x', (0, 0.07), 0.066, 0.16, 0.2, LABEL, n=8),
          B((-0.1, -0.07, 0.04), (0.1, -0.062, 0.1), LABEL, None),
          B((-0.165, -0.071, 0.005), (-0.155, 0.071, 0.135), 'pal_night', None)]                 # sleeve seam
    obj('paper-cups', ps)

def sugar_sack():
    ps = [B((-0.13, -0.07, 0), (0.13, 0.07, 0.27), PAINT, 'vert'),
          P([(-0.07, 0.27), (0.07, 0.27), (0.025, 0.34), (-0.025, 0.34)], 'x', -0.125, 0.125, PAINT),  # folded top
          B((-0.128, -0.03, 0.3), (0.128, 0.03, 0.31), 'pal_night', None),                        # stitched seam
          B((-0.09, -0.074, 0.05), (0.09, -0.068, 0.2), LABEL, None),
          B((-0.03, -0.077, 0.1), (0.03, -0.073, 0.15), 'pal_night', None)]                       # sugar cube mark
    obj('sugar-sack', ps)

def syrup_bottle():
    ps = [Cy('z', (0, 0), 0.06, 0, 0.24, PAINT, n=8),
          Cy('z', (0, 0), 0.045, 0.24, 0.28, PAINT, n=8),
          Cy('z', (0, 0), 0.024, 0.28, 0.33, 'pal_night', n=8),
          B((-0.032, -0.032, 0.33), (0.032, 0.032, 0.355), 'pal_night', None),                    # pump collar
          B((-0.008, -0.008, 0.355), (0.008, 0.008, 0.39), 'pal_night', None),                    # stem
          B((-0.025, -0.07, 0.385), (0.025, 0.025, 0.42), 'pal_night', None),                     # pump head and nozzle
          B((-0.04, -0.061, 0.06), (0.04, -0.053, 0.19), LABEL, None)]
    obj('syrup-bottle', ps)

def pastry_box():
    ps = [B((-0.17, -0.13, 0), (0.17, 0.13, 0.11), PAINT, 'vert'),
          B((-0.172, -0.132, 0.1), (0.172, 0.132, 0.12), PAINT, None),                            # lid
          B((-0.11, -0.08, 0.12), (0.11, 0.08, 0.124), 'pal_glass', None),                         # window
          B((-0.1, -0.135, 0.025), (0.1, -0.13, 0.085), LABEL, None)]
    obj('pastry-box', ps)

def shipping_boxes():
    ps = [B((-0.25, -0.04, 0), (0.25, 0.04, 0.4), PAINT, 'vert')]
    for y in (-0.014, 0.014):                                                                      # edges of the flat boards
        ps.append(B((-0.252, y - 0.003, 0.0), (0.252, y + 0.003, 0.4), 'pal_night', None))
    ps += [B((-0.255, -0.045, 0.15), (0.255, 0.045, 0.18), 'pal_night', None),                    # strap round
           B((-0.03, -0.045, 0.0), (0.03, 0.045, 0.405), 'pal_night', None),                       # strap over
           B((-0.2, -0.044, 0.23), (-0.05, -0.04, 0.35), LABEL, None)]
    obj('shipping-boxes', ps)

def packing_tape():
    ps = []
    for x in (-0.1, 0.0, 0.1):
        ps.append(Cy('y', (x, 0.06), 0.055, -0.045, 0.045, PAINT, n=8))
        ps.append(Q([(x + 0.028 * math.cos(a), -0.046, 0.06 + 0.028 * math.sin(a)) for a in [i * math.pi / 3 for i in range(6)]], 'pal_night'))
    ps += [B((-0.152, -0.05, 0.0), (0.152, 0.05, 0.02), LABEL, None),                              # card base
           B((-0.152, -0.05, 0.1), (0.152, 0.05, 0.115), PAINT, None)]                             # shrink-wrap band in the brand colour
    obj('packing-tape', ps)

def bubble_wrap():
    ps = [Cy('z', (0, 0), 0.115, 0.06, 0.44, 'pal_glass', n=8),
          Cy('z', (0, 0), 0.12, 0, 0.06, PAINT, n=8),
          Cy('z', (0, 0), 0.12, 0.44, 0.5, PAINT, n=8),
          Q([(0.035 * math.cos(a), 0.035 * math.sin(a), 0.501) for a in [i * math.pi / 3 for i in range(6)]], 'pal_glass', (0, 0, 1)),
          B((-0.06, -0.12, 0.18), (0.06, -0.11, 0.32), LABEL, None)]
    obj('bubble-wrap', ps)

def paper_ream():
    ps = [B((-0.15, -0.11, 0), (0.15, 0.11, 0.08), PAINT, 'vert'),
          B((-0.16, -0.105, 0.004), (-0.15, 0.105, 0.076), LABEL, None),                           # paper edges at the ends
          B((0.15, -0.105, 0.004), (0.16, 0.105, 0.076), LABEL, None),
          B((-0.1, -0.114, 0.015), (0.1, -0.108, 0.065), LABEL, None),
          B((-0.15, -0.112, 0.06), (0.15, -0.109, 0.068), 'pal_night', None)]
    obj('paper-ream', ps)

def ink_cartridges():
    ps = [B((-0.1, -0.008, 0), (0.1, 0.012, 0.26), PAINT, 'vert'),                               # backing card
          B((-0.075, -0.04, 0.03), (0.075, -0.008, 0.17), 'pal_glass', 'vert'),                    # blister
          B((-0.08, -0.011, 0.185), (0.08, -0.008, 0.225), LABEL, None),
          B((-0.1, -0.02, 0), (0.1, 0.02, 0.01), PAINT, None)]                                     # foot so it stands
    obj('ink-cartridges', ps)

def cleaning_spray():
    ps = [B((-0.055, -0.035, 0), (0.055, 0.035, 0.22), PAINT, 'vert'),
          B((-0.02, -0.02, 0.22), (0.02, 0.02, 0.25), 'pal_night', None),                          # neck
          B((-0.028, -0.06, 0.25), (0.028, 0.03, 0.31), LABEL, 'vert'),                             # trigger head
          B((-0.012, -0.072, 0.275), (0.012, -0.06, 0.3), 'pal_night', None),                       # nozzle
          B((-0.012, -0.055, 0.2), (0.012, -0.035, 0.25), 'pal_night', None),                       # trigger
          B((-0.04, -0.038, 0.04), (0.04, -0.033, 0.16), LABEL, None)]
    obj('cleaning-spray', ps)

def fruit_crate():
    # small wooden crate of round fruit; the fruit is swap_paint so one model is apples, oranges or lemons
    ps = [B((-0.25, -0.18, 0), (0.25, 0.18, 0.17), 'pal_wood', 'vert'),
          B((-0.12, -0.186, 0.085), (0.12, -0.18, 0.155), LABEL, None)]
    for x, y in ((-0.15, -0.08), (0.0, -0.08), (0.15, -0.08), (-0.075, 0.08), (0.075, 0.08)):
        ps.append(Ico((x, y, 0.175), 0.085, PAINT, sub=1))
    obj('fruit-crate', ps)

def plain_carton():
    ps = [B((-0.15, -0.12, 0), (0.15, 0.12, 0.24), PAINT, 'vert'),
          B((-0.155, -0.004, 0.236), (0.155, 0.004, 0.242), 'pal_night', None),                    # flap seam
          B((-0.04, -0.125, 0.236), (0.04, 0.125, 0.244), 'pal_night', None),                      # tape over the top
          B((-0.1, -0.124, 0.05), (0.1, -0.12, 0.17), LABEL, None)]
    obj('plain-carton', ps)

BUILD = {'coffee-beans': coffee_beans, 'milk-carton': milk_carton, 'paper-cups': paper_cups, 'sugar-sack': sugar_sack,
         'syrup-bottle': syrup_bottle, 'pastry-box': pastry_box, 'shipping-boxes': shipping_boxes,
         'packing-tape': packing_tape, 'bubble-wrap': bubble_wrap, 'paper-ream': paper_ream,
         'ink-cartridges': ink_cartridges, 'cleaning-spray': cleaning_spray, 'fruit-crate': fruit_crate,
         'plain-carton': plain_carton}
for _n in ONLY:
    new_model(_n)
    BUILD[_n]()
    check('prop')
