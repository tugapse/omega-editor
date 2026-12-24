# A start menu

A first screen with a button that starts the game. You make it as a scene of its own, so the game loads only when the player asks for it.

## Make the menu

1. Create a scene called `Menu`, with a camera.
2. Open the {{editor.view_mode_tabs.label.ui}} tab, and choose {{editor.ui_stage.button.add_canvas}}.
3. Add a {{editor.ui_kinds.label.text}} with the name of the game, and a {{editor.ui_kinds.label.button}}.

## Write the script

Make a script called `OpenScene`, and save it with <kbd>Ctrl</kbd>+<kbd>S</kbd>:

```ts
import { ClassMetadata, ClassType, ScriptBehaviour, Scenes, UiButton } from "omega-game-engine";

export class OpenScene extends ScriptBehaviour {

    static metadata: ClassMetadata = {
        name: "OpenScene",
        type: ClassType.EntityBehaviour,
        path: "Scripts",
        description: "A button that opens a scene.",
    };

    sceneName = "Level 1";

    protected override onStart(): void {
        const button = this.parent.getBehaviour(UiButton);
        if (button) this.own(button.onClick.subscribe(() => void Scenes.load(this.sceneName)));
    }
}
```

`own` disconnects the button when the scene ends.

## Put it together

1. Add the `OpenScene` behaviour to the button, on the same entity.
2. In the inspector, write the name of your scene, as it is in the Asset Explorer, without `.scene`.
3. Play the menu, and press the button.
4. On the project's page, open the menu of the `Menu` scene and choose {{app.home.project_page.menu.set_as_start_scene}}. The game now starts there.

## Change it

- For a way back, put the same behaviour on a button of the level, with `Menu` as the scene.
- When you [build the game](../start/play-and-build.md), tick every scene that a button opens.
