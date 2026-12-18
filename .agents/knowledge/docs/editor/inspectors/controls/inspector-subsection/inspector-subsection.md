# InspectorSubsection (`editor/inspectors/controls/inspector-subsection/inspector-subsection.ts`)

This component provides a lightweight, collapsible grouping mechanism for properties within inspector panels.

## Look here to
- How to change the title displayed on the subsection header?
- Where to set the initial collapsed state of the subsection?
- How to trigger an action when the user toggles the subsection open or closed?
- How to visually indicate if the subsection contains properties that have been modified?

## Not here
- The rendering logic for the subsection content itself (handled in `inspector-subsection.html`).
- The logic for determining if properties are dirty (this component only receives the `dirty` input).

## How it works
### Toggling the folded state
1. The `toggle()` method is called.
2. It emits the inverse of the current `folded` state via the `foldedChange` output event.

## Changing it
### Changing the subsection title
1. Modify the `title` input property binding in the calling component.

### Changing the dirty state indicator
1. Modify the `dirty` input property binding in the calling component.
2. If the dirty title needs to be different, also modify the `dirtyTitle` input property binding.

## Contracts & pitfalls
- The component relies on the calling parent component to manage and react to the `foldedChange` output event.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning inputs (`title`, `folded`, `dirty`, `dirtyTitle`) must be provided via immutable references for changes to be detected.

## Configuration
No configuration.
