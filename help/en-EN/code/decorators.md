# Decorators

A decorator is a word that starts with `@`, written above a field of a [script](scripts.md). It changes how that field looks in the inspector: a slider in place of a number, a title, a slot for an entity. The script itself works the same with it or without it.

![A script's fields in the inspector, shaped by decorators](decorators.webp)

## Add one

1. Open the script in the [code editor](code-editor.md).
2. On a new line above the field, type `@`. A list shows every decorator and what it does.
3. Choose one. The code editor also adds it to the `import` at the top of the script.
4. Change what is between the brackets, and press <kbd>Ctrl</kbd>+<kbd>S</kbd>.

A field can have several, one above the other.

## Numbers

| Write | To |
| --- | --- |
| `@range(0, 10, 0.1)` | Show a slider: the lowest value, the highest, and the step. You can leave the step out |
| `@min(0)` | Never take less than this |
| `@max(60)` | Never take more than this |
| `@unit("m/s")` | Show the unit beside the number |

## Choices and links

| Write | To |
| --- | --- |
| `@enumOf(Mood)` | Choose from a list with the names of an `enum` |
| `@entity` | Show a slot for an entity of the scene. Drop one in from the scene tree, or click to search |
| `@entity(Lamp)` | The same, only for entities that have the `Lamp` behaviour |
| `@prefab` | Show a slot for a prefab. Drop one in from the Asset Explorer, or click to search |

A field with `@entity` is a `SceneEntity | null` that starts as `null`. One with `@prefab` is a text that starts as `""`.

## Texts and order

| Write | To |
| --- | --- |
| `@header("Movement")` | Start a section with a title. The fields below stay in it, until the next title |
| `@label("Rest")` | Show another name for the field |
| `@tooltip("…")` | Explain the field when the mouse is over its name |
| `@description("…")` | Write a short paragraph before the field. Above the class, it goes at the top of the behaviour |
| `@space()` | Leave a gap before the field. Write a number in the brackets for a larger one |
| `@order(0)` | Move the field up in its section: the lowest number goes first |

## Hide or lock

| Write | To |
| --- | --- |
| `@readOnly` | Show the value, without letting anyone change it in the inspector |
| `@hidden` | Keep the field out of the inspector. It is still saved with the scene |

## Example: a guard

This script uses all of them, and is the one in the picture.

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

## Good to know

- Some have brackets and some do not: write `@hidden`, but `@space()`.
- A field whose name starts with `_` does not show either, but it is not saved. Use `@hidden` for what the scene must remember.
- The limits only count in the inspector. The script can still give the field any value while the game runs.
- `@range`, `@min`, `@max` and `@unit` go on numbers. On a field of another kind, the code editor marks an error.
