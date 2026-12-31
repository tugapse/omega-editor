# Scripts

A script is a behaviour you write yourself, in TypeScript. Use one for the rules of your game: how the player moves, what a coin does, when a door opens.

## Write your first script

1. Choose {{editor.editor_main_menu.menu.file}} ▸ {{editor.editor_main_menu.menu.new}} ▸ {{editor.editor_main_menu.menu.new_script}}, and name it, for example `Spinner`.
2. Double-click it in the Asset Explorer to open it. It already has the parts you need.
3. Change `update`, which runs on every frame, and `speed`:

```ts
speed = 90;

override update(elapsed: number): void {
    this.transform.rotate(0, this.speed * elapsed, 0);
}
```

4. Press <kbd>Ctrl</kbd>+<kbd>S</kbd>. The script is saved, checked and compiled.
5. Select an entity, add a behaviour, and search for `Spinner`.
6. Play the scene.

`elapsed` is the time since the last frame, in seconds. Multiply by it, and the speed is the same on every computer.

## Settings in the inspector

Every public field of the script, such as `speed`, shows in the inspector. Each entity can have its own value, saved with the scene. Fields that start with `_` do not show.

To shape how a field looks, write a [decorator](decorators.md) above it. These are the most used; type `@` in the code editor to see them all.

| Write | To |
| --- | --- |
| `@range(0, 10, 0.1)` | Show a slider |
| `@header("Movement")` | Start a section with a title |
| `@tooltip("…")` | Explain the field when the mouse is over it |
| `@entity` | Choose an entity of the scene |
| `@hidden` | Keep it out of the inspector |

## When each part runs

- `onStart` runs once, when the game starts.
- `update` runs on every frame.
- `onStop` runs when the game stops, or the entity is removed.

## Draw helpers in the Scene view

A script can draw what helps you edit, such as the range of a turret or a path. These drawings are called gizmos.

```ts
import { ClassMetadata, ClassType, Color, GizmoHelper, ScriptBehaviour } from "omega-game-engine";

export class Turret extends ScriptBehaviour {
    static metadata: ClassMetadata = { name: "Turret", type: ClassType.EntityBehaviour, path: "Scripts" };

    range = 8;

    override onDrawGizmosSelected(gizmos: GizmoHelper): void {
        gizmos.color = new Color(1, 0.8, 0.2);
        gizmos.drawWireSphere(this.transform.worldPosition, this.range);
    }
}
```

- `onDrawGizmosSelected` draws while the entity, or one it is inside of, is selected.
- `onDrawGizmos` draws all the time. A click on what it draws selects the entity.

The button with a polygon, in the viewport's toolbar, hides and shows them. The game has neither the drawings nor the code of these two methods.

## When something fails

If the script has an error, it is saved but not compiled, and a message shows the file and the line. What fails while the game runs is in the {{editor.footer_panel.label.console}} tab of the bottom panel.

## Good to know

- You do not have to reload the scene after you save a script.
- Scenes find a behaviour by its name. If you rename it, the scenes that used it no longer find it.
- How to do things with code, with examples: {{editor.editor_main_menu.menu.help}} ▸ {{editor.editor_main_menu.menu.engine_guide}}. Everything there is to use: {{editor.editor_main_menu.menu.help}} ▸ {{editor.editor_main_menu.menu.engine_docs}}.
