# The scene tree

The scene tree, on the left, lists every entity in the open scene. Use it to select, name, group and copy them.

![The scene tree of a platform game](scene-tree.webp)

## Add an entity

Use the add button at the top of the tree, or the {{editor.editor_main_menu.menu.entity}} menu. You can also drop a prefab, a 3D model or a sound from the [Asset Explorer](../content/asset-explorer.md) on the tree.

## Select

- Click an entity to select it. Its settings appear in the inspector.
- Hold <kbd>Ctrl</kbd> and click to add others, or <kbd>Shift</kbd> and click for all in between.
- With the arrow keys, go up and down, and open or close a group.
- <kbd>Ctrl</kbd>+<kbd>F</kbd> searches: the tree then shows only the entities whose name has what you type.

## Group entities

An entity can be inside another. When you move, turn or scale the outer one, everything inside goes with it.

1. Add an {{editor.scene_tree.label.empty_object}}, and name it.
2. Drag the other entities onto it.

To take an entity out again, open its menu and choose {{editor.scene_tree.menu.label.move_to_root}}.

## The menu of an entity

Right-click an entity to open it.

| Option | What it does |
| --- | --- |
| {{editor.scene_tree.menu.label.add_behaviour}} | Gives the entity something to do, such as physics, a sound or your script |
| {{editor.scene_tree.menu.label.create_child}} | Adds a new entity inside this one |
| {{editor.scene_tree.menu.label.create_empty_child}} | Adds an empty one inside, to group others |
| {{editor.scene_tree.menu.label.duplicate}} | Makes a copy beside it |
| {{editor.scene_tree.menu.label.paste_as_child}} | Pastes what you copied inside this one |
| {{editor.scene_tree.menu.label.prefab}} | What you can do with a copy of a [prefab](prefabs.md) |
| {{editor.scene_tree.menu.label.camera}} | For cameras: {{editor.scene_tree.menu.label.align_with_view}} puts it where you are looking from |

## The scene's own settings

The title at the top of the tree is the scene itself. Choose it to see its settings in the inspector: the background, the fog, its own gravity, and help for scenes with thousands of entities.

## Good to know

- A mark beside the scene's title says that there are changes to save. <kbd>Ctrl</kbd>+<kbd>S</kbd> saves them.
- Delete, cut and move can all be undone with <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
