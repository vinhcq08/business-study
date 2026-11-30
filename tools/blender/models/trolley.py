# trolley (round 5, extra:trolley): a chunky shopping trolley, 0.65 x 1.0 x 1.05 m, front facing -Y.
# Thick white bars (not thin wires) make the basket, a coral handle and a coral child-seat flap at the back,
# a dark chassis with a lower tray, and four caster wheels wheel_FL/FR/RL/RR with their origins at the axles
# (left = -X, as in round 4). The origin is on the floor under the middle of the handle, where the player pushes;
# the empty 'basket' marks the middle of the basket floor, where the game stacks what you buy.
new_model('trolley')
BAR, DARK, HAND = 'pal_white', 'pal_night', 'pal_coral'
t = 0.035
XB, YB0, YB1, ZB0, ZB1 = 0.29, -0.98, -0.14, 0.45, 0.92      # basket: half width, front, back, floor, rim

def bar_x(y, z, x0=-XB, x1=XB):
    return B((x0, y - t / 2, z - t / 2), (x1, y + t / 2, z + t / 2), BAR, None)
def bar_y(x, z, y0=YB0, y1=YB1):
    return B((x - t / 2, y0, z - t / 2), (x + t / 2, y1, z + t / 2), BAR, None)
def post(x, y, z0=ZB0, z1=ZB1):
    return B((x - t / 2, y - t / 2, z0), (x + t / 2, y + t / 2, z1), BAR, None)

bk = [B((-XB, YB0, ZB0 - 0.015), (XB, YB1, ZB0 + 0.015), BAR, None)]                       # wire floor
for z in (ZB0, ZB1):
    bk += [bar_x(YB0, z), bar_x(YB1, z), bar_y(-XB, z), bar_y(XB, z)]                       # bottom frame and rim
bk += [post(x, y) for x in (-XB, XB) for y in (YB0, YB1)]                                    # corner posts
bk += [post(x, -0.56) for x in (-XB, XB)] + [post(0.0, YB0)]
bk += [bar_y(-XB, 0.69), bar_y(XB, 0.69)]                                                   # middle rails on the sides
obj('basket_frame', bk)

hd = [B((-0.31, -0.03, 0.99), (0.31, 0.03, 1.05), HAND, 'vert'),                             # handle
      Rod((-XB, YB1, ZB1), (-XB, 0.0, 1.0), t, DARK), Rod((XB, YB1, ZB1), (XB, 0.0, 1.0), t, DARK),
      B((-0.24, YB1 - 0.08, 0.6), (0.24, YB1 - 0.03, 0.9), HAND, None)]                     # child-seat flap, folded up
obj('handle', hd)

ch = [B((x - 0.02, -0.9, 0.1), (x + 0.02, -0.1, 0.14), DARK, None) for x in (-0.23, 0.23)]  # chassis rails
ch += [B((-0.23, -0.9, 0.1), (0.23, -0.86, 0.14), DARK, None),
       B((-0.22, -0.86, 0.16), (0.22, -0.2, 0.18), DARK, None)]                             # lower tray
ch += [B((x - 0.02, y - 0.02, 0.14), (x + 0.02, y + 0.02, ZB0), DARK, None) for x in (-0.23, 0.23) for y in (-0.86, -0.16)]
obj('chassis', ch)

for nm, x, y in (('wheel_FL', -0.22, -0.85), ('wheel_FR', 0.22, -0.85), ('wheel_RL', -0.24, -0.14), ('wheel_RR', 0.24, -0.14)):
    obj(nm, [Cy('x', (y, 0.06), 0.06, x - 0.025, x + 0.025, DARK, n=6),
             B((x - 0.015, y - 0.015, 0.06), (x + 0.015, y + 0.015, 0.1), DARK, None)], origin=(x, y, 0.06))
marker('basket', (0, (YB0 + YB1) / 2, ZB0 + 0.02))
check('prop', ('basket', 'wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR'))
