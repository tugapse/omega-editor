# AddBehaviourMenuComponent (`src/editor/components/add-behaviour-menu/add-behaviour-menu.ts`)

This component manages the display, filtering, and selection logic for a menu listing available behaviors within the editor interface.

## Look here to
- How to control the visibility and position of the 'editor-add-behaviour-menu' component?
- Where is the logic to filter `ClassMetadata` based on `searchQuery`?
- How to ensure the menu remains visible even when parent elements clip it (portaling)?
- What triggers the menu to close when clicking outside of it or pressing Escape?

## Not here
- The definition of `ClassMetadata`: This structure is imported from `omega-game-engine`.
- Internationalization strings: These are managed via the `scoped` function from [i18n/i18n.md].

## How it works
### Menu Initialization and Portaling
1. The component initializes by setting up its view children (`menuContainer` and `searchInput`).
2. The `menuContainer` setter ensures the menu element is appended to `document.body` if it is not already there, allowing it to escape ancestor clipping.
3. The `searchInput` setter uses `requestAnimationFrame` to ensure the input field receives focus immediately upon component initialization.
4. On component destruction (`ngOnDestroy`), the menu element is detached from `document.body` and the animation frame is cancelled.

### Filtering Behaviors
1. If `searchQuery` is empty, `filteredBehaviours` returns the full `behaviours` array.
2. If `searchQuery` is present, `filteredBehaviours` filters `behaviours` where the behavior's name, description (if present), or type includes the lowercased search query.

### User Interaction Flow
1. When the user types, `onSearch` updates `searchQuery`.
2. When the user clicks outside the menu area, `onDocumentClick` checks if the click target is inside the menu or the component's host element; if not, it calls `close()`.
3. Pressing the Escape key triggers `onEscape`, which calls `close()` if the menu is open.
4. Selecting a behavior calls `selectBehaviour`, which emits the selected `ClassMetadata` via `behaviourSelected` and then calls `close()`.
5. `close()` resets `searchQuery` and emits the `closeMenu` event.

## Changing it
### Adjusting Menu Dimensions and Margins
1. Modify the constants `MENU_WIDTH`, `MENU_MAX_HEIGHT`, or `VIEWPORT_MARGIN` at the top of the file.
2. If the layout logic needs to be more complex than simple clamping, modify the `clampedX` and `clampedY` getters.

### Changing Search Filtering Criteria
1. Modify the logic within `get filteredBehaviours()` to change which properties of `ClassMetadata` are searched (e.g., adding a check against a new property).

## Contracts & pitfalls
- The component assumes `ClassMetadata` objects passed via `@Input() behaviours` have a `name`, `type`, and optionally a `description`.
- The component relies on `window.innerWidth` and `window.innerHeight` being available for correct clamping calculations.
- The `menuContainer` setter must correctly handle detaching the element from `document.body` on destruction to prevent memory leaks.
- The `selectBehaviour` method calls `event.stopPropagation()` to prevent the selection click from triggering the `onDocumentClick` close handler.

## Configuration
No configuration.
