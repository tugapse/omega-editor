# Teclas e comandos

Um script não deve perguntar se o <kbd>Espaço</kbd> está carregado. Pergunta se o jogador quer saltar, e tu escolhes o que faz isso. Assim, o mesmo jogo funciona com o teclado, o rato e qualquer comando, e podes mudar as teclas sem mexer no código.

## Escolher o que faz uma ação

1. Escolhe {{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.project_input}}. Os projetos novos já têm as ações habituais, como `move`, `look` e `jump`.
2. Procura a ação, e escolhe {{editor.project.input_settings.button.press_to_add}}.
3. Carrega na tecla, ou no botão do comando. Para um botão do rato, clica no próprio botão.

Para mudar uma tecla, clica nela e carrega na nova. Em {{editor.project.input_settings.option.add_binding}} está o resto: os analógicos, a cruz e o movimento do rato.

## Ler a ação num script

Clica no código ao lado do nome da ação para o copiar.

| Tipo de ação | No script | Dá |
| --- | --- | --- |
| {{editor.project.input_settings.type.button}} | `Input.isActionPressed('jump')` | `true` na frame em que se carrega. `isActionDown` enquanto está carregado |
| {{editor.project.input_settings.type.axis}} | `Input.getAxis('zoom')` | Um número de -1 a 1 |
| {{editor.project.input_settings.type.vector2}} | `Input.getVector2('move')` | `x` para a direita, e `y` para baixo |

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

## Um mapa para cada momento

Num menu, o mesmo botão confirma em vez de saltar. Põe essas ações noutro mapa, e muda de mapa num script com `Input.setActiveMap('ui')`. {{editor.project.input_settings.label.starts_on}} diz quais estão ativos no início.

## Comandos

Liga o comando e carrega num botão: aparece em {{editor.project.input_settings.title.controllers}}, com o que está a fazer. O ícone de uma ação fica verde enquanto o comando a faz.

Os Joy-Cons e os Pro Controllers também se podem ligar diretamente, no Chrome e no Edge. Liga-os por Bluetooth, e escolhe {{editor.project.input_settings.button.pair}}.

## Dois jogadores

Cada comando é um jogador. Num script, diz qual: `Input.isActionPressed('jump', 1)` é o segundo jogador. Para partilhar o teclado, acrescenta as teclas do outro jogador e escolhe-o ao lado delas.

## Bom saber

- Se a personagem andar sozinha, aumenta {{editor.project.input_settings.label.deadzone}}.
- Num jogo exportado, o navegador do jogador pergunta antes de usar um Joy-Con diretamente. Chama `Input.pairControllers()` quando se clica num botão do teu menu.
