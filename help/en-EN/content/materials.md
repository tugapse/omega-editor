# Materials and textures

A material decides how a surface looks: its colour, how rough or shiny it is, and the pictures on it. You find it in the inspector, in the section of whatever draws the entity.

## Change how something looks

1. Select the entity.
2. Open {{editor.inspectors.material_settings.title.material}} in the inspector.
3. Pick the {{editor.inspectors.material_settings.label.color}}, or put a picture in the colour texture: click the field to choose one, or drop one from the Asset Explorer.

| Option | What it does |
| --- | --- |
| {{editor.inspectors.material_settings.label.roughness}} | 0% is polished, 100% is matt |
| {{editor.inspectors.material_settings.label.metallic}} | Makes it look like metal |
| {{editor.inspectors.material_settings.label.normal_strength}} | How deep the bumps of its relief texture look |
| {{editor.inspectors.material_settings.label.emissive_texture}} | What shines by itself, even in the dark |
| {{editor.inspectors.material_settings.label.reflection}} | How much it mirrors the sky around it |
| {{editor.inspectors.material_settings.label.uv_scale}} | How many times the textures repeat |

## Share a material

An object starts with a material of its own. To use the same one on others:

1. Choose {{editor.materials.button.save_as_material}}. It becomes a file of the project.
2. Put that file in the material field of the other objects.

From then on, a change shows on all of them. If one should differ, select it and choose {{editor.materials.button.make_instance}}. It gets its own copy.

## Leaves, torn cloth and glass

**Holes with clean edges**, as in leaves, hair or torn cloth: use a texture with transparent parts, and raise {{editor.inspectors.material_settings.label.alpha_cutoff}}. What is cut out hides nothing behind it, and casts no shadow. For thin things, also turn off {{editor.inspectors.renderer_inspector.label.hide_faces}} under {{editor.inspectors.renderer_inspector.title.drawing}}, to see them from both sides.

**Things you see through**, as glass: lower {{editor.inspectors.material_settings.label.opacity}}. Then, under {{editor.inspectors.renderer_inspector.title.drawing}}, set {{editor.inspectors.renderer_inspector.label.layer}} to {{editor.inspectors.renderer_inspector.option.layer_transparent}}.

## Textures that look wrong

Open {{editor.inspectors.texture_sampling.button.sampling}} on the texture.

- **Blurred pixel art:** choose a pixelated {{editor.inspectors.texture_sampling.label.filter}}.
- **A line at the edge, or a repeated picture:** change {{editor.inspectors.texture_sampling.label.wrap}}. {{editor.inspectors.texture_sampling.option.repeat}} tiles it, and {{editor.inspectors.texture_sampling.option.clamp}} does not.

## Cubemaps

A cubemap is six images around a point: a sky, or a room to reflect.

1. In Assets, press {{editor.asset_explorer.assets_explorer.button.new_menu_label}} and choose {{editor.asset_explorer.assets_explorer.list.new_cubemap}}. Its window opens.
2. Put an image on each side. Every side says its name and the axis of the world it is towards: standing in the middle and facing {{editor.cubemap.side.front}} (−Z), {{editor.cubemap.side.right}} (+X) is on your right.
3. Drag the view beside them to look around, and check that the edges meet. Then press {{editor.cubemap.button.save}}.

Use it as the picture of the sky, or in a [shader graph](shader-graph.md) with {{editor.shader_graph.node.texture_cubemap}}. A side without an image is black. Images should be square, png, jpg or webp.

## Good to know

- For effects that ordinary settings cannot give, such as water, shields or moving patterns, make a [shader graph](shader-graph.md).
- Saving the scene also saves the materials you changed.
