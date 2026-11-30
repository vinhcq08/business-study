# supermarket-staff (round 5, staff:supermarket): the cashier, on the toy body like the other staff.
# A mint tabard (the shop's accent) over swap_shirt, front and back panels joined over the shoulders, a white
# name badge, dark uniform trousers. Skin, hair and shirt stay swap_* so every cashier can look different.
new_model('supermarket-staff')

def tabard(S):
    bw, bd, tz0, tz1 = S['bw'], S['bd'], S['tz0'], S['tz1']
    return [B((-bw / 2 + 0.06, -bd / 2 - 0.03, tz0 - 0.1), (bw / 2 - 0.06, -bd / 2 + 0.01, tz1 + 0.005), 'pal_mint_green', None),   # front
            B((-bw / 2 + 0.06, bd / 2 - 0.01, tz0 - 0.1), (bw / 2 - 0.06, bd / 2 + 0.03, tz1 + 0.005), 'pal_mint_green', None),     # back
            B((0.08, -bd / 2 - 0.045, tz1 - 0.24), (0.26, -bd / 2 - 0.03, tz1 - 0.14), 'pal_white', None),                         # name badge
            ]

def hair(HD):
    x = HD['x'] + 0.03
    return [B((-x, HD['yf'] + 0.03, HD['z1'] - 0.12), (x, HD['yb'] + 0.03, HD['z1'] + 0.09), 'swap_hair', 'vert'),
            B((-x, HD['yb'] - 0.16, HD['z0'] + 0.2), (x, HD['yb'] + 0.03, HD['z1'] - 0.12), 'swap_hair', None)]

toy(hair=hair, body_extra=(tabard,), pants='pal_night')
check('person', ('head', 'body', 'arm_L', 'arm_R', 'leg_L', 'leg_R'))
