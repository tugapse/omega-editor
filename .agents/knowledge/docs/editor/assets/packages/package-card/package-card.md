# PackageCard (`src/editor/assets/packages/package-card/package-card.ts`)

This component renders a visual card representing a software package from the library, exposing events for user interactions like installation, showing details, or deletion.

## Look here to
- change the displayed icon or summary based on package types
- modify the behavior when the user triggers the 'describe' output
- adjust the inputs required for a package card instance (e.g., `item`, `state`)
- implement logic for the `busy` or `disabled` state of the card

## Not here
- the structure of the package data itself: defined in [app/api/models/package.models.md](/app/api/models/package.models.md)
- the package state management logic: defined in [../package-library.service.md](/src/editor/assets/packages/package-card/package-library.service.md)
- internationalization strings: managed by [i18n/i18n.md](/i18n/i18n.md)

## How it works
### Rendering the Card
1. The component receives required inputs: `item` (PackageResponse), `state` (PackageState), and optional `picture`.
2. Computed signals derive the visual representation: `icon` is determined by `PackageTypes.icon(this.item().types)`, `summary` by `PackageTypes.summary(this.item().types)`, and `size` by `PackageTypes.size(this.item().sizeBytes)`.
3. User interactions trigger outputs: `install`, `show`, `delete`, or `describe`.
4. When the user submits a description via the internal `submit` method, the `editing` signal is set to false, and the `describe` output is emitted with the trimmed name and description.

## Changing it
### Modifying the Icon/Summary Logic
1. Update the logic within `PackageTypes.icon` or `PackageTypes.summary` (external to this file).
2. Ensure the `PackageTypes` utility is correctly imported and available.

### Changing Output Emission
1. Modify the `submit` method to change the emitted data structure or trigger different side effects.
2. Ensure the `describe` output signature matches any consuming component's expectation.

## Contracts & pitfalls
- The `item` input must always provide a valid `PackageResponse` object for computed signals to function correctly.
- The `submit` method relies on `event.preventDefault()` being called, which is handled internally.
- The `describe` output expects an object with `{ name: string; description: string }`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning inputs must be correctly updated to trigger re-renders.

## Configuration
No configuration.
