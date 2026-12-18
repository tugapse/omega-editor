# PropCreatorState (`src/editor/props/creator/prop-creator.state.ts`)

This class manages the entire state lifecycle for a single prop being edited within the Prop Creator interface, handling file loading, recipe updates, preview generation, and saving.

## Look here to
- How to trigger a texture redraw after a change in the prop's visual properties?
- Where to find the logic for opening and loading a specific prop file?
- How to ensure the preview geometry updates correctly when the prop's generator or recipe changes?
- What are the asynchronous steps required before successfully calling `save()`?
- How to handle model loading failures or track which models are currently loading?

## Not here
- The definition of the various prop recipes (GrassRecipe, ModelRecipe, etc.): found in [editor/props/prop-types.md](/editor/props/prop-types.md).
- The core logic for generating prop parts based on the recipe: found in [editor/props/generators/prop-generators.md](/editor/props/generators/prop-generators.md).
- The service responsible for fetching project assets and files: found in [editor/props/prop-files.service.md](/editor/props/creator/prop-creator.state.ts).

## How it works
### Opening a Prop File
1. `open(file)` is called, setting `busy` to true.
2. `this.files.load(projectId, file)` fetches the `PropDocument`.
3. Upon success, `this.file`, `this.doc`, and `this.saved` are set.
4. `this.refreshTexture(true)` is called immediately to generate the initial texture.
5. `this.syncModels()` and `this.syncImages()` are called to begin loading necessary assets.
6. `this.files.models(projectId)` retrieves the list of all available model files.

### Updating Prop Properties
1. `update(patch)` is called, merging the patch into `this.doc`.
2. `clampView()` is called to ensure `variant` and `lod` stay within bounds.
3. `this.refreshTexture()` is called, which schedules a texture redraw via `setTimeout` unless `now` is true.
4. `this.syncModels()` and `this.syncImages()` are called to check for new dependencies.

### Saving the Prop
1. `save()` is called, setting `busy` to true.
2. Checks for required state (`projectId`, `file`, `doc`, `geometry`).
3. If `doc.generator` is 'model', `modelsLoaded(doc.recipe as ModelRecipe)` waits for all required models to finish loading.
4. `TextureParts.images(doc)` determines required images, and `Promise.all` waits for `loadImage(ref)` for all of them.
5. `this.compose(doc)` generates `PropTextures`.
6. `PropCreatorState.encoded(made.albedo)` and `made.normal ? PropCreatorState.encoded(made.normal) : undefined` encode the textures.
7. `PropBinWriter.write()` creates the binary data using `PropBake.binInput()`.
8. `this.files.save()` persists the document and bytes.

### Texture Refresh Flow
1. `refreshTexture()` calculates a unique `key` based on the generator, seed, material, and loaded images.
2. If the `key` matches `this.textureKey`, the function exits early.
3. If not, `this.textureKey` is updated, and a timer is set for `TEXTURE_DELAY_MS`.
4. The callback runs, calls `this.compose(current)` to get textures, and updates `this.texture` and `this.normal` signals.

## Changing it
### Changing the Texture Redraw Delay
1. Modify the constant `TEXTURE_DELAY_MS` at the top of the file.
2. This affects the responsiveness of the preview update after user input in `refreshTexture()`.

### Modifying Model Loading Logic
1. Update `loadModel(ref)` to change how `this.modelErrors` or `this.sources` are updated upon success or failure.
2. Ensure that any changes to model loading behavior are reflected in `modelsLoaded()` if it is called within `save()`.

### Altering How Textures are Composed
1. Modify the `compose(doc)` method to change the inputs passed to `TextureComposer.compose()`.
2. If the texture generation logic changes, ensure the `textureKey` calculation in `refreshTexture()` is updated to maintain correct dependency tracking.

## Contracts & pitfalls
- The `dirty` computed signal relies on `JSON.stringify(this.doc()) !== this.saved()`. Any change to `this.saved` must accurately reflect the state of `this.doc()` to prevent false positives.
- `refreshTexture()` uses a debounce timer (`TEXTURE_DELAY_MS`); rapid updates will only trigger one redraw after the delay.
- `save()` requires that all referenced models are present in `this.sources()` for model generators, otherwise it throws an error.
- The `encoded` static method assumes `ImageCodec.encodePng` returns a structure compatible with `PropBinWriter.write`.

## Configuration
No configuration.
