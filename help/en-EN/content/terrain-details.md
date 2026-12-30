# Grass, trees and rocks of your own

Terrain details are the plants and stones that a terrain spreads over the ground. You can make your own in the {{editor.prop_creator.label.prop_creator}}, which grows trees, grass and rocks from a few settings, or takes them from 3D models.

## Make one

1. In the Asset Explorer, choose {{editor.asset_explorer.assets_explorer.button.new_menu_label}} ▸ {{editor.asset_explorer.assets_explorer.list.prop}}, and pick a tree, grass, a stone or a rock.
2. The {{editor.prop_creator.label.prop_creator}} opens in a window, which you can dock beside the scene. Drag to turn the preview, and use the wheel to zoom. Two buttons over it show a person 1.75 m tall, for the scale, and the wind.
3. Change the shape and the colours.
4. Press <kbd>Ctrl</kbd>+<kbd>S</kbd> to save it. A box tells when it is saved.

## What you can change

| Option | What it does |
| --- | --- |
| {{editor.prop_creator.label.generator}} | A generated shape, or 3D models of the project |
| {{editor.prop_creator.title.variants}} | How many different shapes it has, so they do not all look alike |
| {{editor.prop_creator.label.seed}} | Another number gives another shape |
| {{editor.prop_creator.title.lod}} | Simpler shapes for far away, so the game stays fast |
| {{editor.prop_creator.title.collision}} | Whether things bump into it |

### Trees

Choose a {{editor.prop_creator.title.species}}, such as {{editor.prop_creator.label.tree_preset_oak}}, {{editor.prop_creator.label.tree_preset_pine}} or {{editor.prop_creator.label.tree_preset_palm}}. Then set its {{editor.prop_creator.label.tree_height}} in metres, its {{editor.prop_creator.label.trunk_width}}, its crown, its {{editor.prop_creator.label.leaf_amount}} and its colours. {{editor.prop_creator.button.another_tree}} grows a different one with the same settings. If you choose another species by mistake, {{editor.prop_creator.button.previous_tree}} brings yours back.

{{editor.prop_creator.button.advanced}} shows everything else. There, a tree is built step by step. It starts with a {{editor.prop_creator.label.node_trunk}}. {{editor.prop_creator.button.add_branches}} grow on the trunk, more branches grow on those, and {{editor.prop_creator.button.add_leaves}} come last. Each species has its own {{editor.prop_creator.label.bark_kind}}.

### Grass

Choose a kind, such as {{editor.prop_creator.label.grass_kind_meadow}}, {{editor.prop_creator.label.grass_kind_lawn}} or {{editor.prop_creator.label.grass_kind_clover}}. Then set its {{editor.prop_creator.label.grass_height}} in centimetres, how many {{editor.prop_creator.label.blades}} a tuft has and how wide they are, and the colours. {{editor.prop_creator.label.on_stems}} there can be {{editor.prop_creator.label.stems_ears}}, {{editor.prop_creator.label.stems_flowers}} or {{editor.prop_creator.label.stems_clover}}. The preview shows a bit of field, as a terrain grows it; a button shows one tuft alone.

On a terrain the foot of the grass takes the colour of the ground, and the short grass between the tufts takes the colour of the grass.

### Rocks and stones

Choose a kind. Rocks go from a {{editor.prop_creator.label.rock_kind_boulder}} the size of a person to a {{editor.prop_creator.label.rock_kind_cliff}}, a {{editor.prop_creator.label.rock_kind_canyon}} and a {{editor.prop_creator.label.rock_kind_spire}}. Small stones have their own kinds, such as {{editor.prop_creator.label.rock_kind_pebbles}}, {{editor.prop_creator.label.rock_kind_gravel}} and {{editor.prop_creator.label.rock_kind_flat}}. Then set the width, the height and the depth, what it is made of ({{editor.prop_creator.label.stone_kind}}), how deep its {{editor.prop_creator.label.rock_layers}} and {{editor.prop_creator.label.rock_cracks}} are, and how much {{editor.prop_creator.label.rock_moss}} it has. {{editor.prop_creator.button.another_rock}} makes a different one with the same settings.

## Put it on the terrain

1. Select the terrain, and open the {{editor.inspectors.terrain_inspector.button.plants}} tab.
2. In the section for trees, grass or stones, choose the button to add a {{editor.inspectors.terrain_inspector.button.add_prop}}.
3. Pick yours. {{editor.inspectors.terrain_inspector.label.prop_weight}} sets how often it appears beside the others.

You can also limit it to some slopes, heights and layers.

A terrain's trees start as six of these: a broadleaf, a conifer, a birch, an oak, a pine and a bush. They are made in `Props/Trees` the first time, and are yours to change. A terrain with the simple trees of before keeps them until you choose {{editor.inspectors.terrain_inspector.button.use_real_trees}}.

### Paint only one of them

The brush draws any of the section's details, mixed by their weight. To draw only one, such as an oak, clover or a cliff, pick it above the brush. It grows where you draw, whatever the ground is. Pick {{editor.inspectors.terrain_inspector.label.paint_any}} to have them all again.

Give a detail a weight of 0 to see it only where you paint it.

### Make a cliff

Make a rock of the kind {{editor.prop_creator.label.rock_kind_cliff}} or {{editor.prop_creator.label.rock_kind_canyon}}, add it to the rocks of the terrain, and paint it over a steep slope. The rocks lie along the wall and stand out of it, one over another.

## Use it away from a terrain

Choose {{editor.prop_creator.button.make_prefab}} at the top of the {{editor.prop_creator.label.prop_creator}}, or in the menu of the file in the Asset Explorer. The prefab is made beside it, as big as on a terrain and with its collision. Drag it into the scene as any other [prefab](../scene/prefabs.md). In the inspector of a copy you can pick its {{editor.inspectors.engine_behaviour_inspector.label.variant}} and its {{editor.inspectors.engine_behaviour_inspector.label.wind_strength}}.

When you save the detail again, the copies in the scene and those on terrains change with it.

## Good to know

- Once a section has details of yours, they take the place of the built-in look. Untick them all to have it back.
- Grass and small stones are drawn by the thousand. Keep their shapes simple.
