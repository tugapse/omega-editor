# A door that opens

A door that turns open when the player comes near, and closes when they leave. The same script moves gates, lids and bridges.

## Make the door

1. Add an empty entity where the hinge goes, and name it `Door`.
2. Put the model of the door inside it, moved to one side, so that its edge is on the hinge. The door then turns around its edge, and not around its middle.

## Write the script

Make a script called `Door`, and save it with <kbd>Ctrl</kbd>+<kbd>S</kbd>:

```ts
import { ClassMetadata, ClassType, ScriptBehaviour, range, tooltip } from "omega-game-engine";

export class Door extends ScriptBehaviour {

    static metadata: ClassMetadata = {
        name: "Door",
        type: ClassType.EntityBehaviour,
        path: "Scripts",
        description: "Opens when the player is near.",
    };

    playerName = "Player";

    @range(1, 10, 0.5)
    @tooltip("How near the player has to be")
    distance = 3;

    @range(-180, 180, 5)
    openAngle = 90;

    @tooltip("Degrees a second")
    speed = 180;

    private _angle = 0;

    override update(elapsed: number): void {
        const target = this.playerIsNear() ? this.openAngle : 0;
        const step = this.speed * elapsed;
        const left = target - this._angle;
        this._angle += Math.max(-step, Math.min(step, left));
        this.transform.setLocalRotation(0, this._angle, 0);
    }

    private playerIsNear(): boolean {
        const player = this.scene.getEntitieByName(this.playerName);
        if (!player) return false;
        const [x, y, z] = this.transform.worldPosition;
        const [px, py, pz] = player.transform.worldPosition;
        return Math.hypot(px - x, py - y, pz - z) < this.distance;
    }
}
```

## Put it together

1. Add the `Door` behaviour to the `Door` entity, not to the model inside it.
2. Write the name of your player in the inspector, if it is another.
3. Play the scene, and walk to the door.

## Change it

- To open it the other way, use a negative `openAngle`.
- For a wall that the player cannot cross while it is closed, give the model a collider and a {{editor.inspectors.physics_inspector.label.body_kinematic}} rigid body.
