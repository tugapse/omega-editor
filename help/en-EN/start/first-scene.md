# Build your first scene

A scene is a place in your game: a level, a menu, a room. Everything in it is an entity, such as a cube, a light or a camera. This page takes you from an empty scene to one with something to look at.

![The editor with a golf course open: the scene tree on the left, the viewport in the middle, the inspector on the right and the files below](editor.webp)

## What is on the screen

- **Left:** the [scene tree](../scene/scene-tree.md), with every entity in the scene.
- **Middle:** the [viewport](../scene/viewport.md), where you see the scene and move things.
- **Right:** the [inspector](../scene/inspector.md), with the settings of what is selected.
- **Bottom:** your project's files, the console and the animation panel.

## Add something

1. Open the {{editor.editor_main_menu.menu.entity}} menu.
2. Choose {{editor.editor_main_menu.menu.primitives}}, then a cube. In a 2D project, choose {{editor.editor_main_menu.menu.group_2d}} and a square sprite.
3. The new entity is placed in front of you and is selected.

## Move it

1. Press <kbd>1</kbd> to move, <kbd>2</kbd> to turn or <kbd>3</kbd> to scale.
2. Drag one of the coloured arrows, rings or handles on the entity. Hold <kbd>Ctrl</kbd> to go in steps.
3. For exact numbers, type them under {{editor.inspectors.transform_inspector.title.transform}} in the inspector.

## Look around

- Hold the right mouse button and move the mouse to turn.
- While you hold it, use <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> to fly, and <kbd>Q</kbd> <kbd>E</kbd> to go down and up.
- Hold the middle button to slide the view, and turn the wheel to get closer to what is under the mouse.
- Press <kbd>F</kbd> to frame the selected entity.

## Give the game a camera

You look at the scene through the editor's own camera, which is not part of the game. The game needs one in the scene.

1. Move the view to where the game should be seen from.
2. Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.camera}}.
3. Switch to the {{editor.view_mode_tabs.label.game}} view, above the viewport, to see what the camera sees.

New 2D scenes have a camera from the start. New 3D scenes start with a sky and a sun, but with no camera unless you ask for one in the [project settings](../workspace/settings.md).

## Save

Press <kbd>Ctrl</kbd>+<kbd>S</kbd>, or choose {{editor.editor_main_menu.menu.file}} ▸ {{editor.editor_main_menu.menu.save_scene}}. Then try it: [play the scene](play-and-build.md).

## Good to know

- <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes your last change, and <kbd>Ctrl</kbd>+<kbd>Y</kbd> does it again.
- Press <kbd>F1</kbd> anywhere to open this guide on the page about what is under the mouse.
