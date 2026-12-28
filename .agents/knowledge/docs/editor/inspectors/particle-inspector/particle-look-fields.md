# Particle Look Fields (`src/editor/inspectors/particle-inspector/particle-look-fields.ts`)

This file defines the structure and conditional logic for the particle appearance settings (look fields) within the particle inspector, differentiating between image-based and model-based particles.

## Look here to
- Determine which fields are visible based on whether the particle is an image or a model.
- Find the configuration structure for sheet-based particle frames (columns, rows, frame play modes).
- Identify the conditions under which sorting options are displayed for a particle.
- See how particle blending and scaling properties are exposed in the inspector.

## Not here
- The definition of particle kinds (`ParticleKind`) is in `omega-game-engine`.
- The definition of sorting fields is in `../sprite-inspector/sorting-fields`.
- The definition of settings targets and field types (`SettingsTarget`, `amount`, `choice`, etc.) are in `../settings/settings-target` and `../settings/setting-fields`.

## How it works
### Defining Particle Kind Sections
1. The `KIND_SECTIONS` array is used to present the particle kind selection (`kind`) to the user, allowing selection between `ParticleKind.Image` and `ParticleKind.Model`.

### Defining Sheet Image Fields
1. The `SHEET_SECTIONS` array defines fields for image particles that have multiple frames.
2. The `hasSheet` helper checks if the product of columns and rows is greater than 1.
3. The `plays` helper checks if the particle has a sheet and matches a specific `ParticleFramePlay` type.
4. Fields like `frame_play`, `frame_cycles`, and `frame_rate` are conditionally displayed based on `hasSheet` and the specific `ParticleFramePlay` selected.

### Defining General Look Fields
1. The `LOOK_SECTIONS` array defines the primary appearance settings.
2. Fields like `blending`, `brightness`, and `facing` are only shown if `isImage(p)` is true.
3. Fields like `follows_motion`, `cast_shadows`, and `receive_shadows` are only shown if `isModel(p)` is true.
4. The `sorting` choice is only shown if `covers(p)` is true (i.e., it's an image with Alpha blending).
5. All fields from `SORTING_FIELDS` are conditionally shown if `isImage(p)` is true.

## Changing it
### Modifying image-specific appearance controls
1. Adjust the `LOOK_SECTIONS` array within `src/editor/inspectors/particle-inspector/particle-look-fields.ts`.
2. Change the `when` condition on the desired field (e.g., `isImage`) to alter visibility.
3. If the change affects model behavior, also review the `isModel` check in `src/editor/inspectors/particle-inspector/particle-look-fields.ts`.

### Adding a new sheet frame control
1. Add a new field definition to the `SHEET_SECTIONS` array in `src/editor/inspectors/particle-inspector/particle-look-fields.ts`.
2. Ensure the new field's `when` condition correctly references `hasSheet` or `plays(ParticleFramePlay.X)`.

## Contracts & pitfalls
- The logic relies heavily on `isModel(p)` and `isImage(p)` to gate UI elements; incorrect use of these helpers will result in incorrect visibility.
- The `when` conditions in `LOOK_SECTIONS` must correctly reference the state of the `SettingsTarget` (`p`) to ensure fields appear only when appropriate (e.g., `covers` for sorting).
- The `SORTING_FIELDS` array must contain fields compatible with the `isImage` condition when merged into `LOOK_SECTIONS`.

## Configuration
No configuration.
