# WindowContents (`src/editor/shell/window/window-contents.service.ts`)

This service manages the lifecycle and rendering of components displayed within various window types (floating, docked, or standalone browser windows).

## Look here to
- How to programmatically display a window's content into a specific DOM element.
- Where to check if a window component allows itself to be closed (unsaved changes).
- How to ensure the displayed components are correctly synchronized when the list of open windows changes.
- How to destroy components when a window is closed or removed from the active set.

## Not here
- The definition of a window's configuration structure: see `WindowConfig` in `./window.interface`.
- The mechanism for closing a window: this service calls `this.windows.close(id)` which is handled by `WindowService` ([./window.service.md](/editor/shell/window/window.service.md)).
- The specific components used for windows: these are provided via `WindowConfig.component`.

## How it works
### Initializing Synchronization
1. The `WindowContents` constructor subscribes to `this.windows.windows$`.
2. Upon receiving a new list of open windows (`open`), it calls `this.sync(open)`.
3. `this.sync(open)` iterates over existing tracked references (`this.refs`): if an ID is not in the new list, the reference is deleted and destroyed.
4. It then iterates over the new `open` list: if an ID is not tracked, it calls `this.create(window)` to instantiate and track the new component.

### Creating a Window Component
1. `this.create(window)` uses `createComponent` to instantiate the component specified by `window.component`, injecting the `EnvironmentInjector`.
2. It iterates over `window.inputs` and sets corresponding input values on the component reference.
3. It sets the `data-window-content` attribute on the component's native element.
4. It attaches the component's host view to the application using `this.app.attachView(ref.hostView)`.
5. The resulting `ComponentRef` is stored in `this.refs` mapped by the window ID.

### Showing Content
1. `this.show(id, place)` retrieves the component's native element using `this.element(id)`.
2. If found and not already parented to `place`, it appends the element to `place`.

### Closing a Window
1. `this.close(id)` retrieves the component instance.
2. It checks if the instance implements `Closable` and if `canClose()` returns `false`; if so, it exits early.
3. If closing is permitted, it calls `this.windows.close(id)`.

## Changing it
### Modifying how a window is initially rendered
1. Modify the logic within `this.create(window)` to alter how inputs are set or how the component is initialized.
2. Ensure that any changes to component instantiation logic are consistent with how `WindowConfig` is structured.

### Changing the window content attribute
1. Modify the constant `WINDOW_CONTENT_ATTRIBUTE` to change the HTML attribute used to mark window content.
2. Update all usages of this constant within `this.create(window)` to reflect the change.

## Contracts & pitfalls
- Components registered via `this.refs` must adhere to the `Closable` interface if their closing behavior needs to be checked via `canClose()`.
- The `sync` method assumes that if a window ID exists in `this.refs` but not in the new `open` list, it should be destroyed immediately.
- The `show` method relies on the caller providing a valid `HTMLElement` (`place`) to append the content to.
- The `create` method relies on `window.component` being a valid Angular component type.

## Configuration
No configuration.
