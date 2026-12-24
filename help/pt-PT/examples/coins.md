# Moedas e pontuação

Uma moeda que desaparece quando o jogador lhe toca, e um número no ecrã que aumenta. Os mesmos passos servem para chaves, corações e pontos de controlo.

Precisas de uma cena com um jogador que tenha um corpo rígido e um colisor, como a do projeto 2D de início.

## Fazer a moeda

1. Adiciona à cena um sprite ou uma forma 3D, e chama-lhe `Coin`.
2. Adiciona-lhe um colisor, sem corpo rígido.
3. No colisor, ativa {{editor.inspectors.physics_inspector.label.sensor}}, para o jogador passar através dela.
4. Ativa {{editor.inspectors.physics_inspector.label.contact_events}}, para o script saber que lhe tocaram.

## Fazer a pontuação

1. Abre a aba {{editor.view_mode_tabs.label.ui}}, e escolhe {{editor.ui_stage.button.add_canvas}}.
2. Adiciona {{editor.ui_kinds.label.text}} ao canvas, e chama-lhe `Score`.
3. Escreve 0 no texto, e prende-o ao canto superior direito. Vê [Servir em todos os ecrãs](../two-d/interface.md#make-it-fit-every-screen).

## Escrever o script

Cria um script chamado `Coin`, e guarda-o com <kbd>Ctrl</kbd>+<kbd>S</kbd>:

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

## Juntar tudo

1. Adiciona o comportamento `Coin` à moeda.
2. Confirma que a entidade do jogador se chama `Player`, ou escreve o nome dela no inspetor.
3. Joga a cena, e passa pela moeda.
4. Guarda a moeda como [prefab](../scene/prefabs.md), e põe quantas quiseres.

## Mudar o exemplo

- Para uma moeda que valha mais, muda `points` no inspetor dessa moeda.
- Para ter som, adiciona um [som](../animation/sound.md) à cena, e toca-o a partir de `take`.
