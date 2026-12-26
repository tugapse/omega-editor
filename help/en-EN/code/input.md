# Keys and controllers

A script should not ask if <kbd>Space</kbd> is down. It asks if the player wants to jump, and you choose what does that. The same game then works with the keyboard, the mouse and any controller, and you can change the keys without touching the code.

## Choose what does an action

1. Choose {{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.project_input}}. New projects already have the usual actions, such as `move`, `look` and `jump`.
2. Find the action, and choose {{editor.project.input_settings.button.press_to_add}}.
3. Press the key, or the button of the controller. For a mouse button, click on the button itself.

To change a key, click it and press the new one. {{editor.project.input_settings.option.add_binding}} has the rest: sticks, the D-pad and the mouse's movement.

## Read it in a script

Click the code beside the name of an action to copy it.

| Kind of action | In the script | Gives |
| --- | --- | --- |
| {{editor.project.input_settings.type.button}} | `Input.isActionPressed('jump')` | `true` in the frame it is pressed. `isActionDown` while it is held |
| {{editor.project.input_settings.type.axis}} | `Input.getAxis('zoom')` | A number from -1 to 1 |
| {{editor.project.input_settings.type.vector2}} | `Input.getVector2('move')` | `x` to the right, and `y` down |

```ts
import { Input, ScriptBehaviour } from "omega-game-engine";

export class Player extends ScriptBehaviour {

    speed = 5;

    override update(elapsed: number): void {
        const move = Input.getVector2("move");
        this.transform.translate(move.x * this.speed * elapsed, 0, -move.y * this.speed * elapsed);
        if (Input.isActionPressed("jump")) console.log("Jump!");
    }
}
```

## A map for each moment

In a menu, the same button confirms instead of jumping. Put those actions in another map, and change maps in a script with `Input.setActiveMap('ui')`. {{editor.project.input_settings.label.starts_on}} says which ones are on at first.

## Controllers

Connect the controller and press a button: it shows under {{editor.project.input_settings.title.controllers}}, with what it is doing. The icon of an action turns green while the controller does it.

Joy-Cons and Pro Controllers can also be connected directly, in Chrome and Edge. Connect them by Bluetooth, and choose {{editor.project.input_settings.button.pair}}.

## Two players

Each controller is a player. In a script, say which one: `Input.isActionPressed('jump', 1)` is the second player. To share the keyboard, add the keys of the other player and choose the player beside them.

## Good to know

- If the character walks by itself, raise {{editor.project.input_settings.label.deadzone}}.
- In an exported game, the player's browser asks before it uses a Joy-Con directly. Call `Input.pairControllers()` when a button of your menu is clicked.
