# Files and the Asset Explorer

The Asset Explorer holds every file of the project: scenes, prefabs, models, pictures, sounds, scripts and materials. It is the {{editor.footer_panel.label.assets}} tab of the bottom panel. You can also open it as a window, with the button in its bar.

![The Asset Explorer in the folder of textures](assets.webp)

## Bring files in

1. Drop files or whole folders on the Asset Explorer, or choose {{editor.asset_explorer.assets_explorer.button.upload_label}}.
2. Choose where they go. {{editor.asset_explorer.upload_dialog.asset_upload_dialog.label.put_files_in_folders}} keeps the project tidy.
3. For 3D models, keep {{editor.asset_explorer.upload_dialog.asset_upload_dialog.label.create_prefab_for_models}} ticked, so you can place them in a scene at once.
4. Start the upload. If a file with the same name is already there, choose between {{editor.asset_explorer.upload_dialog.asset_upload_dialog.button.keep_both}}, {{editor.asset_explorer.upload_dialog.asset_upload_dialog.button.replace}} and {{editor.asset_explorer.upload_dialog.asset_upload_dialog.button.skip}}.

After you import a model, the editor shows its scale and collider, and tells you if a texture is missing. Upload the missing pictures, or pick others there.

## Make something new

{{editor.asset_explorer.assets_explorer.button.new_menu_label}} creates folders, scenes, scripts, materials, [shader graphs](shader-graph.md) and [terrain details](terrain-details.md).

## Use a file

- **Drag** a prefab, a model, a sound or a picture to the scene.
- **Drag** a texture or a material to a field in the inspector.
- **Double-click** a file to open it: a scene in the viewport, a script in the code editor, a picture in a preview.

## Find a file

<kbd>Ctrl</kbd>+<kbd>F</kbd> searches the project. <kbd>Backspace</kbd> goes up one folder. Switch between tiles and a list with the buttons in the bar.

## The menu of a file

| Option | What it does |
| --- | --- |
| {{editor.asset_explorer.assets_explorer.menu.rename}} | Changes the name. What uses the file still finds it |
| {{editor.asset_explorer.assets_explorer.menu.duplicate}} | Makes a copy |
| {{editor.asset_explorer.assets_explorer.menu.download}} | Saves it to your computer |
| {{editor.asset_explorer.assets_explorer.menu.where_is_it_used}} | Lists the scenes and files that need it |
| {{editor.asset_explorer.assets_explorer.menu.create_package}} | Saves it in your library, to use in [other projects](packages.md) |
| {{editor.asset_explorer.assets_explorer.menu.move_to_trash}} | Takes it out of the project, but keeps it in the trash |

## Get a file back

1. Choose {{editor.asset_explorer.assets_explorer.button.trash_view}} in the bar.
2. Open the menu of the file, and choose {{editor.asset_explorer.assets_explorer.menu.restore}}.

## Good to know

- Before a file goes to the trash, the editor warns you if a scene still uses it.
- {{editor.asset_explorer.assets_explorer.menu.delete_for_good}} and {{editor.asset_explorer.assets_explorer.button.empty_trash}} cannot be undone.
