# Decorators

Um decorator é uma palavra que começa por `@`, escrita por cima de um campo de um [script](scripts.md). Muda a forma como esse campo aparece no inspetor: uma barra deslizante em vez de um número, um título, um espaço para uma entidade. O script funciona da mesma maneira com ele ou sem ele.

![Os campos de um script no inspetor, com decorators](decorators.webp)

## Acrescentar um

1. Abre o script no [editor de código](code-editor.md).
2. Numa linha nova por cima do campo, escreve `@`. Uma lista mostra todos os decorators e o que cada um faz.
3. Escolhe um. O editor de código também o acrescenta ao `import` no topo do script.
4. Muda o que está entre parênteses e carrega em <kbd>Ctrl</kbd>+<kbd>S</kbd>.

Um campo pode ter vários, uns por cima dos outros.

## Números

| Escreve | Para |
| --- | --- |
| `@range(0, 10, 0.1)` | Mostrar uma barra deslizante: o valor mais baixo, o mais alto e o passo. O passo pode ficar de fora |
| `@min(0)` | Nunca aceitar menos do que isto |
| `@max(60)` | Nunca aceitar mais do que isto |
| `@unit("m/s")` | Mostrar a unidade ao lado do número |

## Escolhas e ligações

| Escreve | Para |
| --- | --- |
| `@enumOf(Mood)` | Escolher numa lista com os nomes de um `enum` |
| `@entity` | Mostrar um espaço para uma entidade da cena. Larga lá uma da árvore da cena, ou clica para procurar |
| `@entity(Lamp)` | O mesmo, só para entidades que têm o comportamento `Lamp` |
| `@prefab` | Mostrar um espaço para um prefab. Larga lá um do explorador de recursos, ou clica para procurar |

Um campo com `@entity` é um `SceneEntity | null` que começa em `null`. Um com `@prefab` é um texto que começa em `""`.

## Textos e ordem

| Escreve | Para |
| --- | --- |
| `@header("Movement")` | Começar uma secção com título. Os campos de baixo ficam nela, até ao título seguinte |
| `@label("Rest")` | Mostrar outro nome para o campo |
| `@tooltip("…")` | Explicar o campo quando o rato está por cima do nome |
| `@description("…")` | Escrever um parágrafo curto antes do campo. Por cima da classe, fica no topo do comportamento |
| `@space()` | Deixar um intervalo antes do campo. Escreve um número entre parênteses para um maior |
| `@order(0)` | Subir o campo na sua secção: o número mais baixo fica primeiro |

## Esconder ou bloquear

| Escreve | Para |
| --- | --- |
| `@readOnly` | Mostrar o valor, sem deixar que alguém o mude no inspetor |
| `@hidden` | Não mostrar o campo no inspetor. Continua a ser guardado com a cena |

## Exemplo: um guarda

Este script usa-os a todos, e é o da imagem.

```ts
import {
    ClassMetadata, ClassType, SceneEntity, ScriptBehaviour,
    description, entity, enumOf, header, hidden, label, max, min, order,
    prefab, range, readOnly, space, tooltip, unit,
} from "omega-game-engine";

enum Mood { Calm, Alert, Angry }

@description("Walks around, and shoots who comes close.")
export class Guard extends ScriptBehaviour {

    static metadata: ClassMetadata = {
        name: "Guard",
        type: ClassType.EntityBehaviour,
        path: "Scripts",
        description: "",
    };

    @header("Movement")
    @range(0, 10, 0.1)
    @unit("m/s")
    @tooltip("How fast it walks")
    speed = 3;

    @label("Rest")
    @min(0)
    @max(60)
    @unit("s")
    restTime = 2;

    @header("Behaviour")
    @enumOf(Mood)
    mood = Mood.Calm;

    @space()
    @description("Who to look for.")
    @entity
    target: SceneEntity | null = null;

    @prefab
    arrow = "";

    @order(0)
    title = "Night guard";

    @readOnly
    arrowsShot = 0;

    @hidden
    lastSeen = 0;
}
```

## Bom saber

- Uns têm parênteses e outros não: escreve `@hidden`, mas `@space()`.
- Um campo cujo nome começa por `_` também não aparece, mas não é guardado. Usa `@hidden` para o que a cena tem de recordar.
- Os limites só contam no inspetor. O script pode dar qualquer valor ao campo com o jogo a correr.
- `@range`, `@min`, `@max` e `@unit` são para números. Num campo de outro tipo, o editor de código marca um erro.
