# Uma porta que abre

Uma porta que abre quando o jogador chega perto, e fecha quando ele se afasta. O mesmo script move portões, tampas e pontes.

## Fazer a porta

1. Adiciona uma entidade vazia no sítio da dobradiça, e chama-lhe `Door`.
2. Põe o modelo da porta dentro dela, chegado para um lado, com a borda na dobradiça. Assim a porta roda pela borda, e não pelo meio.

## Escrever o script

Cria um script chamado `Door`, e guarda-o com <kbd>Ctrl</kbd>+<kbd>S</kbd>:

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

## Juntar tudo

1. Adiciona o comportamento `Door` à entidade `Door`, e não ao modelo que está dentro dela.
2. Se o teu jogador tiver outro nome, escreve-o no inspetor.
3. Joga a cena, e anda até à porta.

## Mudar o exemplo

- Para abrir para o outro lado, usa um `openAngle` negativo.
- Para o jogador não passar com a porta fechada, dá ao modelo um colisor e um corpo rígido {{editor.inspectors.physics_inspector.label.body_kinematic}}.
