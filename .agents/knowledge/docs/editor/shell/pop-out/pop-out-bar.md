# PopOutBar (`src/editor/shell/pop-out/pop-out-bar.ts`)

This component renders the title bar for a pop-out window, providing controls for minimizing and maximizing the window.

## Look here to
- Implement the logic for minimizing the pop-out window bar.
- Change the visual appearance or sizing of the pop-out bar.
- Modify the behavior when the window is already minimized.
- Update the icon displayed on the pop-out bar.

## Not here
- The definition of the `Icon` component itself ([app/components/icon/icon.md](/app/components/icon/icon.md)).
- The internationalization translation functions ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Rendering the Pop-Out Bar
1. The `PopOutBar` component renders its template, which displays the provided `icon()` and `title()`.
2. A button for minimizing is rendered; its title attribute changes based on the `minimized()` input, and clicking it emits the `minimize` output.
3. A button for maximizing is rendered, which emits the `maximize` output upon clicking.

## Changing it
### Adjusting Bar Height
1. Modify the constant `POP_OUT_BAR_HEIGHT` to change the fixed height of the bar.
2. Update the `height` style property within the `:host` selector in the component's template styles.

### Changing Window Control Behavior
1. Modify the logic within the template's `(click)` handlers for the minimize and maximize buttons to emit different events or call different handlers.
2. Ensure the `minimized()` input correctly reflects the current state required by the UI logic.

## Contracts & pitfalls
- The `title` and `icon` inputs must be provided by the parent component.
- The component relies on the `tr` function from `scoped('editor.window')` for all localized strings, which must be correctly initialized via `i18n/i18n.ts`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be driven by input changes or explicit change detection calls from the parent.

## Configuration
No configuration.
