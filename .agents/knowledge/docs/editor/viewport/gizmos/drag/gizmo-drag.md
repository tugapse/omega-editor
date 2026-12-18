# GizmoDrag (`src/editor/viewport/gizmos/drag/gizmo-drag.ts`)

This abstract class defines the contract for any handle being dragged within the viewport, managing the transformation updates based on mouse movement relative to a starting point.

## Look here to
- implement a specific drag behavior for a gizmo handle
- determine how a drag operation translates pixel movement to transform changes
- find the base class for handling interactive gizmo dragging
- understand how the drag calculation relates to the viewport size

## Not here
- The specific implementation of snapping logic: handled by `GizmoSnap` ([./gizmo-snap.md]).
- The definition of the view or screen coordinates: handled by `GizmoView` and `ScreenPoint` ([./gizmo-view.md]).
- The core transformation logic: managed by the `Transform` object from `omega-game-engine`.

## How it works
### Dragging a Transform
1. An instance of a concrete `GizmoDrag` subclass is created, receiving the `Transform` to modify and the initial `ScreenPoint` where the drag started (`pressed`).
2. The abstract method `moveTo` is called, passing the current `GizmoView`, the current `mouse` `ScreenPoint`, and an optional `GizmoSnap`.
3. The concrete implementation of `moveTo` uses the current mouse position and the initial pressed position to calculate the new state of the `Transform`.
4. The protected helper `halfViewports` calculates how many half-viewport units the mouse has moved along a given direction vector, using the distance between `mouse` and `pressed`.
5. The protected helper `unit` normalizes a pixel vector (`v`) into a unit direction vector, provided its length meets a minimum threshold (`shortest`).

## Changing it
### Implementing a new drag type
1. Create a new class that extends `GizmoDrag`.
2. Implement the abstract `moveTo(view: GizmoView, mouse: ScreenPoint, snap?: GizmoSnap | null): void` method according to the desired behavior.
3. Ensure the constructor correctly receives the target `Transform` and the initial `ScreenPoint`.

## Contracts & pitfalls
- The `GizmoDrag` constructor assumes the `Transform` and `pressed` point are valid for the drag operation.
- The `moveTo` method must correctly interpret the `GizmoView` state, as the camera can move during a drag.
- The `halfViewports` calculation relies on the view's `height` being non-zero.
- The `unit` method returns `null` if the input vector is too short, which must be handled by the caller.

## Configuration
No configuration.
