# DockZones (`editor/shell/docking/dock-zones.ts`)

This file defines the possible locations (zones) where a window can be docked within the application workspace.

## Look here to
- What are the valid docking locations for a window?
- How do I check if a given value is a recognized `DockZone`?
- Which zones are considered user-resizable?

## Not here
(Omit section)

## How it works
### Defining Dock Zones
1. The `DockZone` type defines the possible string literals: 'left', 'right', 'bottom', 'center', 'split'.
2. `DOCK_ZONES` exports a constant array listing all valid zones in a specific order.
3. `SizedZone` is derived by excluding 'center' from `DockZone`, representing zones whose size is user-configurable.
4. `isDockZone` acts as a type guard, checking if an input value exists within the `DOCK_ZONES` array.

## Changing it
### Adding a new docking location
1. Add the new location string to the `DockZone` union type.
2. Add the new string to the `DOCK_ZONES` array.
3. If the new zone should be user-resizable, ensure it is not 'center' when defining `SizedZone` logic, or update `SizedZone` definition if necessary.

## Contracts & pitfalls
- `DockZone` values are strictly limited to 'left', 'right', 'bottom', 'center', or 'split'.
- `SizedZone` explicitly excludes 'center', meaning 'center' zones are not intended for user-set sizing.
- The order in `DOCK_ZONES` is fixed and defines the order of available zones.

## Configuration
No configuration.
