# The viewport

The viewport is where you see the scene and place things in it. Three tabs above it change what you see: {{editor.view_mode_tabs.label.scene}} to build, {{editor.view_mode_tabs.label.ui}} to edit the game's [interface](../two-d/interface.md), and {{editor.view_mode_tabs.label.game}} to see what the player will.

## Move around

| Do this | To |
| --- | --- |
| Hold the right mouse button | Look around |
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Q</kbd> <kbd>E</kbd> | Move, and go down or up |
| <kbd>Shift</kbd> | Move faster |
| Hold the middle mouse button | Slide the view |
| Turn the wheel | Get closer to, or further from, what is under the mouse |
| <kbd>F</kbd>, or double-click an entity | Frame it |

You can change the buttons and the speeds in the [settings](../workspace/settings.md), on the {{editor.settings_window.section.viewport_camera}} page.

## Move, rotate and scale

1. Select an entity.
2. Pick a tool: move (<kbd>1</kbd>), rotate (<kbd>2</kbd>) or scale (<kbd>3</kbd>).
3. Drag one of the coloured handles.

<kbd>4</kbd> switches the handles between {{editor.viewport_toolbar.label.local}}, which follow the entity, and {{editor.viewport_toolbar.label.world}}, which never turn.

### Go in steps

Hold <kbd>Ctrl</kbd> while you drag. The magnet button in the toolbar sets the size of the steps: {{editor.snap_settings.label.grid}}, {{editor.snap_settings.label.angle}} and {{editor.snap_settings.label.scale}}.

## The 2D view

{{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.view_2d}} looks at the scene flat, from the front. It only changes your view. The cameras of the scene stay as they are.

## The game view

{{editor.view_mode_tabs.label.game}} shows what the scene's main camera sees. If the scene has none, choose {{editor.canvas.button.add_camera}} to put one where you are looking from. Pick a {{editor.viewport_toolbar.label.aspect_shape}} to see the game as it would be on another screen.

When you select a camera in the {{editor.view_mode_tabs.label.scene}} view, a small picture in the corner shows what it sees.

## Is it running well?

Show the stats with {{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.engine_stats}}. They tell how many frames are drawn each second, and how long each one takes.

## Good to know

- The game has the keyboard while it plays. Click outside the picture to use the editor's keys.
