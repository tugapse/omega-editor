# DockOverlay (`src/editor/shell/docking/dock-overlay.ts`)

This component is responsible for visually rendering guides and a preview box over the workspace while a window is being dragged, indicating where it can be docked.

## Look here to
- How to change the visual appearance (CSS styles) of the drag guides or the preview box.
- Where to modify the logic that determines which zone is currently being hovered over during a drag operation.
- How to adjust the visual representation of the docking icons shown on the guides.
- Where the drag service is injected and accessed for rendering state.

## Not here
- The definition of the drag service itself: handled by [./dock-drag.service.md](/editor/shell/docking/dock-drag.service.md).
- The specific SVG icon definitions for each dock zone: defined in [./dock-zone-labels.md](/editor/shell/docking/dock-zone-labels.md).

## How it works
### Rendering Drag State
1. The component uses `inject(DockDragService)` to gain access to the `drag` service.
2. It checks `drag.preview()`: if a preview box exists, it renders a `div` positioned and sized according to the box coordinates.
3. It iterates over `drag.guides()`: for each `guide`, it renders a `div` representing a potential docking area.
4. Inside the guide loop, it checks `drag.over() === guide.zone` to apply the `.over` class, visually highlighting the active drop zone.
5. It uses `DOCK_ZONE_ICONS` to render the appropriate SVG icon within each guide based on `guide.zone`.

## Changing it
### Modifying the visual style of the drag overlay
1. Update the CSS properties within the `:host` selector to change the overlay's fixed positioning or z-index.
2. Adjust the styles for `.preview` to change the background color or opacity of the preview box.
3. Modify the styles for `.guide` or `.guide.over` to change the appearance of the potential drop zones.

## Contracts & pitfalls
- The component relies on `DockDragService` providing accurate, up-to-date state via `drag.preview()` and `drag.guides()`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning visual updates depend entirely on the inputs/state provided by the injected `DockDragService`.
- The SVG icons are drawn using `currentColor`, so changes to the CSS color variables (`--editor-panel-color`, etc.) will affect the icon color.

## Configuration
No configuration.
