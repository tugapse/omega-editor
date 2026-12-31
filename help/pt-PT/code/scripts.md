# Scripts

Um script é um comportamento escrito por ti, em TypeScript. Usa um para as regras do teu jogo: como anda o jogador, o que faz uma moeda, quando abre uma porta.

## Escrever o primeiro script

1. Escolhe {{editor.editor_main_menu.menu.file}} ▸ {{editor.editor_main_menu.menu.new}} ▸ {{editor.editor_main_menu.menu.new_script}}, e dá-lhe um nome, por exemplo `Spinner`.
2. Dá-lhe um duplo clique no Explorador de Recursos para o abrir. Já traz as partes de que precisas.
3. Muda o `update`, que corre em todos os fotogramas, e a `speed`:

```ts
speed = 90;

override update(elapsed: number): void {
    this.transform.rotate(0, this.speed * elapsed, 0);
}
```

4. Prime <kbd>Ctrl</kbd>+<kbd>S</kbd>. O script é guardado, verificado e compilado.
5. Seleciona uma entidade, adiciona um comportamento, e procura `Spinner`.
6. Joga a cena.

`elapsed` é o tempo desde o último fotograma, em segundos. Multiplica por ele, e a velocidade é a mesma em todos os computadores.

## Definições no inspetor

Cada campo público do script, como `speed`, aparece no inspetor. Cada entidade pode ter o seu valor, guardado com a cena. Os campos que começam por `_` não aparecem.

Para mudares o aspeto de um campo, escreve um [decorator](decorators.md) por cima. Estes são os mais usados; escreve `@` no editor de código para os veres todos.

| Escreve | Para |
| --- | --- |
| `@range(0, 10, 0.1)` | Mostrar uma barra deslizante |
| `@header("Movement")` | Começar uma secção com título |
| `@tooltip("…")` | Explicar o campo quando o rato está por cima |
| `@entity` | Escolher uma entidade da cena |
| `@hidden` | Não o mostrar no inspetor |

## Quando corre cada parte

- `onStart` corre uma vez, quando o jogo começa.
- `update` corre em todos os fotogramas.
- `onStop` corre quando o jogo para, ou quando a entidade é retirada.

## Desenhar ajudas na vista Cena

Um script pode desenhar o que te ajuda a editar, como o alcance de uma torre ou um caminho. Estes desenhos chamam-se gizmos.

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

- `onDrawGizmosSelected` desenha enquanto a entidade, ou uma onde ela esteja dentro, está selecionada.
- `onDrawGizmos` desenha sempre. Um clique no que desenha seleciona a entidade.

O botão com um polígono, na barra da vista, esconde-os e mostra-os. O jogo não tem os desenhos nem o código destes dois métodos.

## Quando alguma coisa falha

Se o script tiver um erro, é guardado mas não compilado, e uma mensagem mostra o ficheiro e a linha. O que falha com o jogo a correr está na aba {{editor.footer_panel.label.console}} do painel inferior.

## Bom saber

- Não precisas de voltar a carregar a cena depois de guardares um script.
- As cenas encontram um comportamento pelo nome. Se o mudares, as cenas que o usavam deixam de o encontrar.
- Como fazer coisas com código, com exemplos em inglês: {{editor.editor_main_menu.menu.help}} ▸ {{editor.editor_main_menu.menu.engine_guide}}. Tudo o que há para usar: {{editor.editor_main_menu.menu.help}} ▸ {{editor.editor_main_menu.menu.engine_docs}}.
