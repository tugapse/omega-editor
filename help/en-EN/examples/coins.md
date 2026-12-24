# Coins and a score

A coin that disappears when the player touches it, and a number on the screen that goes up. You can use the same steps for keys, hearts and checkpoints.

You need a scene with a player that has a rigid body and a collider, such as the one of the 2D starter project.

## Make the coin

1. Add a sprite or a 3D shape to the scene, and name it `Coin`.
2. Add a collider to it, with no rigid body.
3. In the collider, turn on {{editor.inspectors.physics_inspector.label.sensor}}, so that the player goes through it.
4. Turn on {{editor.inspectors.physics_inspector.label.contact_events}}, so that the script knows about the touch.

## Make the score

1. Open the {{editor.view_mode_tabs.label.ui}} tab, and choose {{editor.ui_stage.button.add_canvas}}.
2. Add a {{editor.ui_kinds.label.text}} to the canvas, and name it `Score`.
3. Write 0 as its text, and tie it to the top right corner. See [Make it fit every screen](../two-d/interface.md#make-it-fit-every-screen).

## Write the script

Make a script called `Coin`, and save it with <kbd>Ctrl</kbd>+<kbd>S</kbd>:

```ts
import { ClassMetadata, ClassType, ColliderBehaviour, ScriptBehaviour, UiText } from "omega-game-engine";

export class Coin extends ScriptBehaviour {

    static metadata: ClassMetadata = {
        name: "Coin",
        type: ClassType.EntityBehaviour,
        path: "Scripts",
        description: "Adds to the score when the player touches it.",
    };

    points = 1;
    playerName = "Player";

    protected override onStart(): void {
        const collider = this.parent.getBehaviour(ColliderBehaviour);
        if (!collider) return;
        collider.onContact = (event, other) => {
            const body = other.parent;
            if (event.started && this.parent.active && body.name === this.playerName) this.take();
        };
    }

    private take(): void {
        this.parent.active = false;
        const score = this.scene.getEntitieByName("Score")?.getBehaviour(UiText);
        if (score) score.text = String(Number(score.text) + this.points);
    }
}
```

## Put it together

1. Add the `Coin` behaviour to the coin.
2. Check that the player's entity is called `Player`, or write its name in the inspector.
3. Play the scene, and walk through the coin.
4. Save the coin as a [prefab](../scene/prefabs.md), and place as many as you like.

## Change it

- For a coin worth more, change `points` in the inspector of that coin.
- For a sound, add a [sound](../animation/sound.md) to the scene, and play it from `take`.
