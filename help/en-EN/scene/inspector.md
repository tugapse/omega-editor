# The inspector

The inspector, on the right, shows the settings of the selected entity. What you change shows in the scene at once, and <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes it.

![The inspector with the settings of a light](inspector.webp)

## What every entity has

- **{{editor.inspectors.entity_inspector.label.name}}:** how you and your scripts find it.
- **{{editor.inspectors.entity_inspector.label.tag}}:** a word that several entities can share, such as "enemy".
- **{{editor.inspectors.transform_inspector.title.transform}}:** its {{editor.inspectors.transform_inspector.title.position}}, {{editor.inspectors.transform_inspector.title.rotation}} and {{editor.inspectors.transform_inspector.title.scale}}. The rotation is in degrees. Inside another entity, they count from that one.

Lights and cameras have their own settings here too. See [Cameras and lights](cameras-and-lights.md).

## Behaviours

An entity does nothing by itself. Behaviours give it something to be or to do: a shape to draw, a body for the physics, a sound, or a script of yours.

1. Select an entity.
2. Under {{editor.inspectors.entity_inspector.title.behaviours}}, choose the button to add one.
3. Search for it by name, and pick it.

Each behaviour has its own section. Turn off {{editor.inspectors.behaviour_panel.label.active}} to try the scene without it, or remove it with {{editor.inspectors.behaviour_panel.button.remove}}. Sections start closed. The arrow at the end of a title opens and closes the section, and each entity keeps its sections as you left them.

The two arrows before the switch move a behaviour up or down. They also run in that order, from the top.

## Link to another entity

Some settings ask for an entity or a prefab, for example what a camera should follow.

- Click the field and search for it, or
- drag it there, from the scene tree or from the Asset Explorer.

The same works with textures, models, materials and sounds.

## More room for the scene

Turn the inspector into a floating window with {{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.inspector_as_window}}.

## Good to know

- Hold the mouse over the name of a setting to read what it does.
- If the entity is a copy of a [prefab](prefabs.md), a bar at the top says so, and tells how many things differ.
