# Menus and on-screen text

The interface is what the player sees over the game: a score, a life bar, a menu with buttons. You build it in the {{editor.view_mode_tabs.label.ui}} view, on a flat screen of its own.

## Start an interface

1. Open the {{editor.view_mode_tabs.label.ui}} tab above the viewport.
2. Choose {{editor.ui_stage.button.add_canvas}}. The canvas is the screen that everything else goes on.
3. With the canvas selected, choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.ui}}, and add a {{editor.ui_kinds.label.text}}, a {{editor.ui_kinds.label.button}} or another element.
4. Drag it into place, and drag its corners to resize it.

| Element | What it is for |
| --- | --- |
| {{editor.ui_kinds.label.panel}} | A box behind other elements |
| {{editor.ui_kinds.label.text}} and {{editor.ui_kinds.label.image}} | Words and pictures |
| {{editor.ui_kinds.label.button}} | Something to press |
| {{editor.ui_kinds.label.toggle}}, {{editor.ui_kinds.label.slider}} and {{editor.ui_kinds.label.input}} | Options the player sets |
| {{editor.ui_kinds.label.progress}} | Life, energy or loading |
| {{editor.ui_kinds.label.layout}} | Puts what is inside it in a row, a column or a grid |
| {{editor.ui_kinds.label.scroll}} | A list longer than its space |

## Make it fit every screen

- **{{editor.inspectors.ui_inspector.label.anchor}}:** ties an element to a corner, a side or the centre. A score tied to the top right stays there on any screen.
- **{{editor.inspectors.ui_inspector.label.scaling}}:** on the canvas, {{editor.inspectors.ui_inspector.option.scale}} makes everything grow with the screen.
- **{{editor.inspectors.ui_inspector.label.safe_area}}:** keeps away from the notch of a phone.

Choose another screen in the toolbar, such as {{editor.ui_stage.label.screen_phone}}, to check it.

## A pause menu

On the canvas of the menu, turn on {{editor.inspectors.ui_inspector.label.modal}}. While it shows, the game gets neither clicks nor keys, and the menu can be used with the arrows or a gamepad.

## Signs in the world

A {{editor.ui_kinds.label.canvas_world}} is an interface on a surface in the scene, such as a control panel. {{editor.ui_kinds.label.text_world}} is for a name over a character: turn on {{editor.inspectors.ui_inspector.label.face_camera}}, and it can always be read.

## Good to know

- A button does nothing until a script on the same entity says what it does. See [Scripts](../code/scripts.md).
- Inside a layout, the order in the scene tree decides the place of each element.
- Upload a font to the project to have the same letters on every device.
