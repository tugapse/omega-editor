# PostProcessInspector (`editor/inspectors/post-process-inspector/post-process-inspector.ts`)

This file implements the Angular component responsible for displaying and managing the settings and effects of a `PostProcessVolume` within the editor interface.

## Look here to
- How to update the `PostProcessVolume` being inspected when the component is initialized.
- Where to modify the logic that determines if the view is rendered at reduced quality (`reduced` getter).
- How to trigger a save action for a color table texture via `saveTable()`.
- Where to apply a predefined visual preset (`ReadyLook`) to the volume using `use()`.
- How to check if a texture loaded for the color table matches expected dimensions (`checkTable()`).

## Not here
- The definition of `PostProcessVolume` or its properties: defined in `omega-game-engine`.
- The implementation of the `BehaviourTarget` wrapper: defined in `../settings/behaviour-target`.
- The structure of the settings fields: defined in `./post-process-fields`.
- How to handle texture selection choices: defined in `editor/assets/texture-refs.md`.

## How it works
### Initialization and Input Binding
1. The component receives a `PostProcessVolume` via the `@Input() volume`.
2. Upon receiving the volume, `this.target` is initialized using `new BehaviourTarget(volume)`, and `this.checkTable()` is called to validate the color table texture.

### Color Table Validation Flow
1. `checkTable()` is called when the volume is set or when `setTable()` is called.
2. It retrieves the texture URI from `this.volume.colorTable.texture`.
3. If a URI exists, it attempts to load the image using `Resources.for().loadImage(uri)`.
4. If loading succeeds, it checks if the loaded image dimensions match the expected size using `ColorTableImage.sizeOf()`.
5. The `notTable` flag is set based on whether the image loaded and if its size is incorrect.
6. `this.changes.markForCheck()` is called to notify Angular of potential view updates.

### Applying a Ready Look
1. The `use(look: ReadyLook)` method is called with a `ReadyLook`.
2. `ReadyLooks.apply(this.volume, look)` applies the preset to the volume.
3. `this.editor.sceneEdited.emit()` is called to notify the editor of the change.

## Changing it
### Modifying the reduced quality check
1. Change the logic within the `protected get reduced()` getter.
2. This relies on `EngineQuality.host.postEffects` and `PostQuality.Full` from `omega-game-engine`.

### Changing the color table save mechanism
1. Modify the `saveTable()` method.
2. This requires using `ColorTableFile.png()` to generate the file content and `FileDownloadService.save()` to persist it.

## Contracts & pitfalls
- The `volume` input must be provided (`@Input({ required: true })`).
- The `checkTable()` method relies on `Resources.for().loadImage(uri)` succeeding; failure results in `null` and `notTable` being set based on the URI check.
- The `setTable()` method must call `this.editor.sceneEdited.emit()` after updating the texture URI.
- The `use()` method relies on `ReadyLooks.apply` correctly mutating the `PostProcessVolume`.

## Configuration
No configuration.
