# AddBehaviourMenuComponent (`editor/inspectors/add-behaviour-menu/add-behaviour-menu.ts`)

This component renders a searchable, positioned menu allowing users to select available behaviours for an editor context, managing its visibility and interaction lifecycle.

## Look here to
- How to adjust the maximum dimensions (MENU_WIDTH, MENU_MAX_HEIGHT) of the behaviour menu.
- Where to modify the logic for filtering behaviours based on search input.
- How to change the default behavior when the menu is closed (e.g., resetting the search query).
- How to ensure the menu remains visible even when parent containers clip content (portal logic).
- Where to hook into the selection event when a user chooses a behaviour.

## Not here
- The implementation of text matching logic: handled by [editor/shared/search-text.ts](/editor/shared/search-text.md).
- Internationalization strings: managed via [i18n/i18n.ts](/i18n/i18n.md).
- The definition of a behaviour object: defined by `ClassMetadata` from `omega-game-engine`.

## How it works
### Menu Initialization and Positioning
1. The component receives `behaviours`, `isOpen`, `menuX`, and `menuY` via `@Input()`.
2. The `menuContainer` setter ensures the menu element is appended to `document.body` if it is not already there, preventing clipping issues.
3. The `searchInput` setter schedules a focus call using `requestAnimationFrame` when the component is ready.
4. The `clampedX` and `clampedY` getters calculate the final, viewport-safe position based on `menuX` and `menuY` and defined margins.

### User Interaction Flow
1. If `isOpen` is true, the menu is active.
2. The `onSearch` method updates `searchQuery` upon user input in the search field.
3. The `filteredBehaviours` getter returns a subset of `behaviours` matching `searchQuery` using `SearchText.matches`.
4. The `onDocumentClick` listener checks if the click target is outside both the menu and the component's host element; if so, it calls `close()`.
5. The `onEscape` listener calls `close()` if the Escape key is pressed while the menu is open.
6. When a user clicks a behaviour, `selectBehaviour` emits `behaviourSelected` and then calls `close()`.
7. `close()` resets `searchQuery` and emits `closeMenu`.

## Changing it
### Adjusting Viewport Constraints
1. Modify `MENU_WIDTH` or `MENU_MAX_HEIGHT` constants at the top of the file to change the menu's fixed size limits.
2. Adjust `VIEWPORT_MARGIN` to change the required padding around the menu edges.

### Implementing Custom Search Logic
1. Modify the `filteredBehaviours` getter.
2. Update the call to `SearchText.matches` to use different fields from `ClassMetadata` or change the matching criteria.

### Changing Menu Closing Behavior
1. Modify the `close()` method to execute different logic instead of just resetting `searchQuery` and emitting `closeMenu`.
2. If the menu should not close on external clicks, remove the logic inside `onDocumentClick`.

## Contracts & pitfalls
- The menu relies on `ClassMetadata` objects having a `name`, `description`, and `type` property for filtering to work correctly.
- The component assumes that `window.innerWidth` and `window.innerHeight` are available when `clampedX`/`clampedY` are accessed.
- The menu element is intentionally detached from its parent and appended to `document.body` via the `menuContainer` setter; this must be respected for correct positioning.
- The `onDocumentClick` logic relies on `this.menuEl` and `this.elementRef.nativeElement` being correctly populated.

## Configuration
No configuration.
