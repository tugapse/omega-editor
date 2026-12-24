# Prefabs

A prefab is an entity saved as a file, with everything inside it. Use one for anything you need many of, such as a tree, an enemy or a lamp. Change the prefab, and every copy of it changes too.

## Get a prefab

Every 3D model you import can become one. When you upload a model, keep {{editor.asset_explorer.upload_dialog.asset_upload_dialog.label.create_prefab_for_models}} ticked. For a model that is already in the project, open its menu in the Asset Explorer and choose {{editor.asset_explorer.assets_explorer.menu.import_as_prefab}}.

## Put copies in the scene

Drag the prefab from the [Asset Explorer](../content/asset-explorer.md) to the viewport or to the scene tree. Drag it again for another copy.

## Change every copy

1. In the Asset Explorer, open the menu of the prefab and choose {{editor.asset_explorer.assets_explorer.menu.open_prefab_edit}}. A bar above the viewport shows that you are editing it.
2. Make your changes.
3. Choose {{editor.button.save}}, or press <kbd>Ctrl</kbd>+<kbd>S</kbd>.
4. Choose {{editor.button.back_to_scene}}.

## Change one copy

Select it in the scene and change it as you would any other entity. It keeps the difference, and still follows the prefab in everything else. The bar at the top of the inspector shows what you can do next:

| Option | What it does |
| --- | --- |
| {{editor.inspectors.entity_inspector.button.apply_to_prefab}} | Writes this copy's changes into the prefab, for all copies |
| {{editor.inspectors.entity_inspector.button.revert}} | Drops this copy's changes. It stays where it is |
| {{editor.inspectors.entity_inspector.button.unlink}} | Makes it an ordinary entity that no longer follows the prefab |

The same actions are in the scene tree, in the {{editor.scene_tree.menu.label.prefab}} menu of the entity.

## Good to know

- Where a copy is does not count as a change. You can place each one freely.
- When you import a model again, its prefab stays linked to your scenes.
- If you leave a prefab without saving, its changes are lost. The editor asks first.
