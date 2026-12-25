# AnimatorControllerWindow (`src/editor/animator-controller/controller-window/controller-window.ts`)

This component manages the UI for editing an Animator's controller, displaying parameters, the state/transition graph, and selection controls in a unified window.

## Look here to
- How do I open the Animator controller window for a specific Animator ID?
- Where is the logic to add a new state to the controller graph?
- What is the lifecycle hook responsible for centering the graph view?
- How is the `ControllerSession` initialized and used within this component?

## Not here
- The definition of the Animator entity itself: This component only receives an `animatorId` input.
- The implementation details of the graph visualization: Handled by `ControllerGraph` ([editor/animator-controller/controller-graph/controller-graph.md]).
- The logic for applying edits: Handled by `ControllerSession` ([editor/animator-controller/controller-session/controller-session.md]).

## How it works
### Opening the Controller Window
1. Call `AnimatorControllerWindow.open` passing the `WindowService`, `animatorId`, and `entityName`.
2. `windows.openOnceWhere` checks if a window already exists for the specified `animatorId`.
3. If opening, the component's `ngOnInit` calls `this.session.open(this.animatorId())` to initialize the session for the Animator.
4. `ngAfterViewInit` calls `setTimeout(() => this.graph?.center(), 50)` to ensure the graph view is centered after rendering.

### Adding a State
1. A user interaction triggers `addState(event)`.
2. The selected clip value is retrieved from the event target.
3. If a clip is selected, the view center coordinates (`at`) are retrieved from `this.graph?.viewCenter()`.
4. `ControllerEdits.addState` is called using the current `ControllerSession` to generate edits.
5. `this.session.apply(next)` commits the edits to the session.
6. The selection is updated to the newly added state using `this.session.selection.set`.

## Changing it
### Modifying how the window is opened
1. Change the call site to `AnimatorControllerWindow.open` to alter window behavior.
2. If changing the title or icon, update the arguments passed to `windows.openOnceWhere`.
3. Ensure the `animatorId` input is correctly passed to the window configuration.

### Changing the state addition logic
1. Modify `addState` to change how `ControllerEdits.addState` is called or what data is passed to it.
2. If the coordinate calculation needs adjustment, modify the logic retrieving `at` from `this.graph?.viewCenter()`.
3. If the selection update needs to change, modify the call to `this.session.selection.set`.

## Contracts & pitfalls
- The component relies on `animatorId` being provided via `input.required<string>()` for initialization.
- `ngOnInit` assumes `this.session.open(this.animatorId())` successfully opens the session for the provided ID.
- `ngAfterViewInit` relies on `ControllerGraph` being available and having a `center()` method.
- `addState` assumes `ControllerEdits.addState` returns an object containing a `states` array with the newly added state.

## Configuration
No configuration.
