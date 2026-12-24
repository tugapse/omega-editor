# Um menu inicial

Um primeiro ecrã com um botão que começa o jogo. Faz-se numa cena só para ele, e assim o jogo só carrega quando o jogador pede.

## Fazer o menu

1. Cria uma cena chamada `Menu`, com uma câmara.
2. Abre a aba {{editor.view_mode_tabs.label.ui}}, e escolhe {{editor.ui_stage.button.add_canvas}}.
3. Adiciona {{editor.ui_kinds.label.text}} com o nome do jogo, e {{editor.ui_kinds.label.button}}.

## Escrever o script

Cria um script chamado `OpenScene`, e guarda-o com <kbd>Ctrl</kbd>+<kbd>S</kbd>:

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

`own` desliga o botão quando a cena acaba.

## Juntar tudo

1. Adiciona o comportamento `OpenScene` ao botão, na mesma entidade.
2. No inspetor, escreve o nome da tua cena, tal como está no Explorador de Recursos, sem `.scene`.
3. Joga o menu, e carrega no botão.
4. Na página do projeto, abre o menu da cena `Menu` e escolhe {{app.home.project_page.menu.set_as_start_scene}}. O jogo passa a começar aí.

## Mudar o exemplo

- Para voltar atrás, põe o mesmo comportamento num botão do nível, com `Menu` como cena.
- Quando [construíres o jogo](../start/play-and-build.md), marca todas as cenas que um botão abre.
