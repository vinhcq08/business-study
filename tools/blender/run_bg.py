"""Build models in a background Blender, so the open Blender is never at risk (round 5).

    blender -b -P tools/blender/run_bg.py -- <name> [<name> ...]

Runs run_model.py (build, save art/blender/<name>.blend, check and export with the Runway add-on, review pictures)
in a separate Blender process. The Runway add-on is loaded from the user's preferences; if it is missing, it is
registered straight from tools/blender/runway_town_exporter.py.
"""
import bpy, os, sys
_TOOLS = os.path.dirname(os.path.abspath(__file__))
if 'rt_settings' not in bpy.types.Scene.bl_rna.properties:
    _a = {'__name__': 'runway_town_exporter'}
    exec(open(os.path.join(_TOOLS, 'runway_town_exporter.py'), encoding='utf-8').read(), _a)
    _a['register']()
RUN_MODEL_PATH = os.path.join(_TOOLS, 'run_model.py')
NAMES = sys.argv[sys.argv.index('--') + 1:]
exec(open(RUN_MODEL_PATH, encoding='utf-8').read())
