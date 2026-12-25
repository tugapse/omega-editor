# PoseBar (`editor/animation/panel/pose-bar/pose-bar.ts`)

This component renders the UI bar for managing and interacting with character posing within the animation editor.

## Look here to
- modify the component's selector used in templates
- change the template or styling for the pose bar UI
- inject or utilize the `AnimationSession` or `PoseTools` services within the pose bar
- adjust the internationalization scope for the pose bar strings

## Not here
- the full implementation details of pose tools: found in [../../pose/pose-tools.service.md](/editor/pose/pose-tools.md)
- the core animation session logic: found in [../../animation-session.service.md](/editor/animation-session.md)
- the translation function implementation: found in [../../i18n/i18n.md](/i18n/i18n.md)

## How it works
### Initialization
1. The `PoseBar` component is initialized.
2. It injects `AnimationSession` and `PoseTools` services.
3. It accesses the localized strings via the `tr` constant derived from `scoped('editor.animation.panel.pose_bar')`.
4. The component uses `ChangeDetectionStrategy.OnPush`.

## Changing it
### Updating UI appearance
1. Modify the `templateUrl` property in the `@Component` decorator to point to a new template file.
2. Modify the `styleUrl` property in the `@Component` decorator to point to a new SCSS file.

### Changing dependencies
1. If `AnimationSession` behavior needs modification, changes must be made in [../../animation-session.service.md](/editor/animation-session.md).
2. If pose tool functionality needs modification, changes must be made in [../../pose/pose-tools.service.md](/editor/pose/pose-tools.md).

## Contracts & pitfalls
- The component relies on `ChangeDetectionStrategy.OnPush`, meaning manual change detection must be triggered if state changes outside of Angular's standard change detection cycle.
- The component assumes that `AnimationSession` and `PoseTools` services are correctly initialized and available via `inject()`.

## Configuration
No configuration.
