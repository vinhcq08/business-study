import bpy
"""Run inside Blender to rebuild, check, export, save and photograph models.

    RUN_MODEL_PATH = r'<repo>/tools/blender/run_model.py'; NAMES = ['cafe-exterior']; exec(open(RUN_MODEL_PATH).read())

Each name is built by tools/blender/models/<name>.py (or by a group script listed in GROUPS),
saved to art/blender/<name>.blend, checked and exported with the Runway add-on into world/models/,
and photographed into review/<name>-front.png and review/<name>-game.png.
Set EXPORT = False to build and save without exporting.
"""
import os
_TOOLS = os.path.dirname(RUN_MODEL_PATH)
_ROOT = os.path.dirname(os.path.dirname(_TOOLS))
_ART = os.path.join(_ROOT, 'art', 'blender')
_WORLD = os.path.join(_ROOT, 'world', 'models')
_REVIEW = os.path.join(_ROOT, 'review')

# name -> (add-on type, add-on role, review picture kind)
ROLES = {
    'cafe-exterior': ('building', 'business:cafe', 'building'),
    'saas-exterior': ('building', 'business:saas', 'building'),
    'shop-exterior': ('building', 'business:shop', 'building'),
    'agency-exterior': ('building', 'business:agency', 'building'),
    'idea-exterior': ('building', 'business:idea', 'building'),
    'kiosk': ('building', 'kiosk', 'building'), 'bank': ('building', 'bank', 'building'),
    'library': ('building', 'library', 'building'), 'investors': ('building', 'investors', 'building'),
    'house': ('building', 'house', 'building'),
    'tree': ('prop', 'tree', 'prop'), 'bench': ('prop', 'bench', 'prop'), 'crate': ('prop', 'crate', 'prop'),
    'avatar': ('person', 'avatar', 'person'),
    'cafe-interior': ('interior', 'interior:cafe', 'interior'),
    'saas-interior': ('interior', 'interior:saas', 'interior'),
    'shop-interior': ('interior', 'interior:shop', 'interior'),
    'agency-interior': ('interior', 'interior:agency', 'interior'),
    'staff-barista': ('person', 'staff:cafe', 'person'),
    'staff-developer': ('person', 'staff:saas', 'person'),
    'staff-packer': ('person', 'staff:shop', 'person'),
    'staff-designer': ('person', 'staff:agency', 'person'),
}
for _f in ('cafe-table', 'espresso-basic', 'espresso-pro', 'office-desk', 'server-rack', 'warehouse-shelf',
           'packing-bench', 'parcel', 'design-desk'):
    ROLES[_f] = ('prop', 'furniture', 'prop')
for _v in ('ponytail', 'cap', 'bighair', 'child', 'teen', 'elder', 'slim', 'broad', 'round', 'glasses',
           'backpack', 'headphones', 'stripes', 'tshirt', 'overalls'):
    ROLES['townsperson-' + _v] = ('person', 'townsperson', 'person')
# street kit (round 4: the add-on now has the Street piece role, exported as street:<name>)
STREET_KIT = ('street-lamp', 'bin', 'planter', 'bollard', 'hydrant', 'traffic-light', 'street-sign', 'mailbox',
              'bike-rack', 'bus-stop', 'road-straight', 'road-crosswalk', 'road-intersection')
for _s in STREET_KIT:
    ROLES[_s] = ('prop', 'street', 'prop')
# round 4 (docs/model-tasks-4.md)
for _h in ('house-home', 'house-flats', 'house-workshop', 'house-cottage'):
    ROLES[_h] = ('building', 'house', 'building')
for _f in ('apartment-block', 'apartment-tall', 'corner-shop', 'office-block', 'terrace-houses', 'bakery',
           'launderette', 'pharmacy'):
    ROLES[_f] = ('building', 'filler', 'building')
for _f in ('skyline-tower', 'skyline-slab', 'skyline-twin', 'skyline-stepped', 'skyline-crane', 'skyline-dome'):
    ROLES[_f] = ('building', 'skyline', 'building')
for _f in ('hatchback', 'sedan', 'taxi', 'city-bus', 'delivery-van', 'food-truck'):
    ROLES[_f] = ('vehicle', 'vehicle', 'vehicle')
for _f in ('market-stall', 'ice-cream-cart', 'cafe-parasol-set', 'newspaper-box', 'atm', 'phone-booth',
           'bicycle-parked', 'construction-set', 'rooftop-set', 'billboard', 'tree-pine', 'tree-blossom',
           'fountain', 'playground', 'hedge', 'flower-bed', 'picnic-table', 'park-gate'):
    ROLES[_f] = ('prop', 'street', 'prop')
# round 5 (docs/model-tasks-5.md): the supermarket and the east district
ROLES['supermarket'] = ('building', 'place', 'building')
ROLES['supermarket-interior'] = ('interior', 'interior-place', 'interior')
PRODUCTS = ('coffee-beans', 'milk-carton', 'paper-cups', 'sugar-sack', 'syrup-bottle', 'pastry-box', 'shipping-boxes',
            'packing-tape', 'bubble-wrap', 'paper-ream', 'ink-cartridges', 'cleaning-spray', 'fruit-crate', 'plain-carton')
for _f in PRODUCTS:
    ROLES[_f] = ('prop', 'product', 'product')     # 'product' pictures are framed close: at 15 m they are a few pixels
for _f in ('trolley', 'shopping-basket', 'dog', 'umbrella', 'shopping-bag', 'coffee-cup'):
    ROLES[_f] = ('prop', 'extra', 'held')          # round 4's people extras now have their role too; close pictures
ROLES['supermarket-staff'] = ('person', 'staff:supermarket', 'person')
for _f in ('car-park-bay', 'trolley-shelter'):
    ROLES[_f] = ('prop', 'street', 'prop')
ROLES.update(globals().get('ROLE_OVERRIDES', {}))

# models built by a shared script: script file -> how it builds one name
GROUPS = {'street-props': list(STREET_KIT),
          'townsperson-variants': [k for k in ROLES if k.startswith('townsperson-')],
          'products': list(PRODUCTS)}

_g = {'__file__': os.path.join(_TOOLS, 'runway_build_helpers.py')}
exec(open(_g['__file__']).read(), _g)
_g['ART'] = _ART
RESULTS = {}
import io, contextlib, sys
_LOG = io.StringIO()
_real_stdout = sys.stdout
for _name in (NAMES if 'NAMES' in globals() else [NAME]):
  with contextlib.redirect_stdout(_LOG):
      _script = next((s for s, ns in GROUPS.items() if _name in ns), _name)
      bpy.ops.wm.read_homefile(use_empty=True)      # a clean file per model (avoids crashes when clearing the last one)
      _g['ONLY'] = [_name]
      _g['SAVE_IN_SCRIPT'] = False
      exec(open(os.path.join(_TOOLS, 'models', _script + '.py')).read(), _g)
      _g['save'](_ART, _name)
      _t, _r, _k = ROLES.get(_name, (None, None, 'prop'))
      _errs, _warns = ([], [])
      if _t and (globals().get('EXPORT', True)):
          _errs, _warns = _g['rt_export'](_t, _r, _name, _WORLD, allow_height=(_r == 'skyline'))
          _g['save'](_ART, _name)
      if globals().get('RENDER_LIVE', True):        # RENDER_LIVE = False: render later with tools/blender/render_review.py
          _g['review_shots'](_name, _k, _REVIEW)
      RESULTS[_name] = dict(tris=_g['LAST_CHECK'].get('tris'), errors=_errs, warnings=_warns)
for _l in _LOG.getvalue().splitlines():
    if any(k in _l for k in ('tris ', 'PROBLEMS', 'ERROR', 'WARN', 'NOT EXPORTED', 'Traceback', 'Error')):
        print(_l)
print('RESULTS', RESULTS)
