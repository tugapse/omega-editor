# MenuStack (`src/editor/shell/popup-menu/menu-stack.ts`)

This component renders a stack of nested menus, where each level is displayed in its own scrollable panel.

## Look here to
- How to change the positioning logic for subsequent menu panels relative to their parents.
- Where to hook into the selection process when a `MenuNode` is picked from any level.
- How to control whether drag-and-pick functionality is enabled for the menu stack.
- Where the menu stack handles mouse leaving or context menu events.

## Not here
- The definition of a menu item structure: found in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The logic for navigating or managing the menu state: handled by `MenuNavigator` (imported).
- The rendering of individual menu panels: handled by `MenuPanel` (imported).

## How it works
### Rendering the Menu Stack
1. The component iterates over `nav().levels()` to get all menu levels.
2. For each `level`, it renders an `<editor-menu-panel>` component, passing the level's nodes, level index (`i`), the navigation state (`nav()`), the calculated anchor position (`anchorOf(i)`), and the drag-pick state (`dragPick()`).
3. The component listens for a `(picked)` event on each panel, emitting the selected `MenuNode` via `picked.emit($event)`.
4. The component's host listener prevents context menus (`$event.preventDefault()`) and triggers `nav().leave()` when the mouse leaves the host element.

### Running a Picked Node
1. The static method `MenuStack.run(node)` is called with a `MenuNode`.
2. It attempts to execute `node.run?.()`.
3. If execution fails, it logs an error using `console.error` including the node's label.

## Changing it
### Adjusting Panel Positioning Logic
1. Modify the `protected anchorOf(level: number)` method.
2. Update the logic to calculate the `MenuAnchor` based on the desired parent panel and the row position from `this.nav().openRow(level - 1)`.
3. Ensure the fallback logic (`return this.anchor();`) matches the required default behavior.

### Modifying Node Execution Behavior
1. Change the implementation inside `MenuStack.run(node: MenuNode)`.
2. Adjust the error handling block to change how errors are logged or if they are suppressed.
3. If the execution should not be asynchronous, remove the `async` keyword and `await` from `MenuStack.run`.

## Contracts & pitfalls
- The `MenuNavigator` input (`nav`) must be provided and must implement methods like `levels()`, `openRow()`, and `leave()`.
- The `MenuAnchor` input (`anchor`) must be provided, serving as the initial anchor point.
- The `anchorOf(level)` function relies on finding the correct parent panel (`this.panels().find(...)`) which assumes panels are rendered in sequential order corresponding to levels.
- The `MenuNode` picked must have a callable `run` property if execution is expected.

## Configuration
No configuration.
