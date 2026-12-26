"""Rounds the object's hard edges and bakes the shade that gathers in its corners and joints.

    blender --background --python blender/refine.py -- [--edge 0.012] [--size 2048] [--samples 96]

Reads  blender/object.glb        (npm run to-blender)
Writes blender/out/object.glb    the same meshes, by the same names, in the same places
       blender/out/shade.png     the baked shade, on a second set of UVs
Then:  npm run from-blender

For shapes that need real modelling (cloth, castings, faces of machines), model over the import in Blender, keep the mesh names, and run this at the end.
"""
import math, os, sys
import bpy
import bmesh  # after bpy, or it is not found when Blender runs as a Python module

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda name, default: type(default)(args[args.index(name) + 1]) if name in args else default
EDGE, SIZE, SAMPLES = opt('--edge', 0.012), opt('--size', 2048), opt('--samples', 96)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, 'object.glb'))
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']; faces_before = sum(len(o.data.polygons) for o in meshes)
assert len({o.data for o in meshes}) == len(meshes) or [setattr(o, 'data', o.data.copy()) for o in meshes]  # every mesh gets shade of its own

for o in meshes:
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); small = max(1e-6, min(d for d in o.dimensions if d > 1e-5) if any(d > 1e-5 for d in o.dimensions) else 1)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=max(o.dimensions) * 1e-5)  # the web version is split along every edge
    sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(50)]
    lengths = sorted(e.calc_length() for e in bm.edges); fine = lengths[len(lengths) // 10] * 0.3  # never round a part by more than its own detail can take
    if sharp and EDGE > 0: bmesh.ops.bevel(bm, geom=sharp, offset=min(EDGE, small * 0.12, fine), segments=2, profile=0.5, affect='EDGES', clamp_overlap=True)
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(50))
    while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    layer = me.uv_layers.new(name='shade'); me.uv_layers.active = layer; layer.active_render = True

def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects: o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]

select(meshes); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.003, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=0.003, scale=True); bpy.ops.object.mode_set(mode='OBJECT')

# bake, standing on the ground. It starts white, so a part too small to catch a pixel stays clean instead of black
image = bpy.data.images.new('shade', SIZE, SIZE, float_buffer=False); image.colorspace_settings.name = 'Non-Color'; image.generated_color = (1, 1, 1, 1)
inside = [o for o in meshes if '_inside' in o.name]  # surfaces seen from within, like the lining of a shade, are baked facing the viewer
for o in inside: o.data.flip_normals()
mat = bpy.data.materials.new('bake'); mat.use_nodes = True; node = mat.node_tree.nodes.new('ShaderNodeTexImage'); node.image = image; mat.node_tree.nodes.active = node
for o in meshes: o.data.materials.clear(); o.data.materials.append(mat)
low = min((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices); reach = max(max(o.dimensions) for o in meshes)
bpy.ops.mesh.primitive_plane_add(size=reach * 8, location=(0, 0, low - reach * 0.002)); ground = bpy.context.object
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
if not sc.world: sc.world = bpy.data.worlds.new('world')
sc.world.light_settings.distance = reach * 0.35
sc.render.bake.margin = 8; sc.render.bake.use_clear = False; select(meshes); bpy.ops.object.bake(type='AO')
image.filepath_raw = os.path.join(OUT, 'shade.png'); image.file_format = 'PNG'; image.save()

for o in inside: o.data.flip_normals()
bpy.data.objects.remove(ground); select(meshes)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'object.glb'), export_format='GLB', use_selection=True, export_materials='NONE', export_yup=True, export_apply=False)
print(f'{len(meshes)} meshes, {faces_before} faces before, {sum(len(o.data.polygons) for o in meshes)} after. Next: npm run from-blender')
