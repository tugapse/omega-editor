# AddBehaviourMenuComponent (`src/editor/inspectors/add-behaviour-menu/add-behaviour-menu.ts`)

This component renders a searchable, positioned dropdown menu that allows users to select available behaviours for an editor context.

## Look here to
- How to change the maximum width or height constraints of the behaviour menu?
- Where to modify the logic for filtering behaviours based on the search input?
- How to ensure the menu remains visible even when parent elements clip content?
- How to trigger the menu closing when clicking outside of it or pressing Escape?
- Where to hook into the selection event to process the chosen behaviour?

## Not here
- The definition of a behaviour object: detailed in `omega-game-engine`'s `ClassMetadata`.
- Internationalization strings: managed via `i18n/i18n.ts` ([i18n/i18n.md]).

## How it works
### Initialization and Positioning
1. The component initializes, setting up references to the menu element (`menuEl`) and search input (`searchInputEl`).
2. The `menuContainer` setter ensures the menu is appended to `document.body` if it's not already there, preventing clipping issues.
3. The `searchInput` setter uses `requestAnimationFrame` to focus the search input upon component readiness.
4. The `clampedX` and `clampedY` getters calculate the final, viewport-safe position based on input `menuX` and `menuY`.

### Filtering and Display
1. The `filteredBehaviours` getter filters the input `behaviours` array based on the current `searchQuery` matching the behaviour's name, description, or type.
2. The `onSearch` method updates the internal `searchQuery` whenever the search input changes.

### Interaction Flow
1. When a user clicks outside the menu area, the `onDocumentClick` host listener checks if the click target is outside the menu or the component host; if so, it calls `close()`.
2. Pressing the Escape key triggers `onEscape`, which calls `close()` if the menu is open.
3. When a behaviour is selected via `selectBehaviour`, the event is emitted via `behaviourSelected`, and the menu is closed.
4. The `close()` method resets `searchQuery` and emits `closeMenu`.

## Changing it
### Adjusting Menu Size Limits
1. Modify the constants `MENU_WIDTH` or `MENU_MAX_HEIGHT` at the top of the file.
2. If the change requires different boundary logic, update the `clampedX` or `clampedY` getters accordingly.

### Changing Search Filtering Logic
1. Modify the `filteredBehaviours` getter.
2. Adjust the conditions within the `.filter()` call to change what properties (`name`, `description`, `type`) are searched against or how the matching is performed (e.g., changing `.includes()` to regex matching).

## Contracts & pitfalls
- The component relies on the `behaviours` input containing valid `ClassMetadata` objects.
- The menu positioning (`menuX`, `menuY`) is subject to clamping by `clampedX` and `clampedY` to stay within viewport bounds.
- The menu element is dynamically moved to `document.body` via the `menuContainer` setter; ensure any cleanup logic in `ngOnDestroy` correctly handles this detachment.
- The `onDocumentClick` listener relies on `this.menuEl` and `this.elementRef.nativeElement` to correctly determine if a click occurred inside the component boundary.

## Configuration
No configuration.
