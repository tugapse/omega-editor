# ParticleInspector (`src/editor/inspectors/particle-inspector/particle-inspector.ts`)

This component provides the user interface for inspecting and modifying the properties of a particle system defined by `ParticleSystemBehaviour`.

## Look here to
- How do I change the particle system's texture URI using the inspector?
- Where is the logic to switch between using simple shapes and using a mesh URI for particles?
- How is the `ParticleSystemBehaviour` instance linked to this inspector component?
- What sections of the particle system properties are available for editing (e.g., motion, life, emission)?
- How do I trigger a scene update after modifying a particle system property?

## Not here
- The definition of particle kinds or system behaviors: `omega-game-engine` types.
- The specific UI components used for displaying settings: `BehaviourPanel` ([editor/inspectors/behaviour-panel/behaviour-panel.md]), `InpectorTogglePanel` ([editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md]).
- The list of available texture choices: `TextureChoice` ([editor/assets/texture-refs.md]).

## How it works
### Initialization and Binding
1. The component is initialized, injecting `EditorService` and setting up internal references to various particle field sections (`TIME_SECTIONS`, `KIND_SECTIONS`, etc.).
2. The `system` Input property is set, which initializes the internal `BehaviourTarget` using the provided `ParticleSystemBehaviour`.
3. The component exposes `system` and `behaviour` getters to provide access to the bound particle system data.

### Setting Texture URI
1. The `setImage` method is called with a `TextureChoice`.
2. It sets the `textureUri` property on the `BehaviourTarget` using the choice's URI (or empty string if null).
3. It emits `editor.sceneEdited` via `EditorService` to notify the editor of the change.

### Setting Trail Texture URI
1. The `setTrailImage` method is called with a `TextureChoice`.
2. It sets the `trails.textureUri` property on the `BehaviourTarget` using the choice's URI (or empty string if null).
3. It emits `editor.sceneEdited` via `EditorService` to notify the editor of the change.

### Using Particle Shape
1. The `useShape` method is called when a shape selection element changes.
2. It retrieves the corresponding primitive from `ParticleMeshes.all` based on the select value.
3. If a valid primitive exists, it calls `this.system.useMeshData()` with the created mesh data.
4. The select element's value is cleared.

### Using Particle Mesh URI
1. The `useMesh` method is called with a URI string.
2. It attempts to call `this.system.useMeshUri(uri)`.
3. If successful, it emits `editor.sceneEdited`. If an error occurs, it logs the failure to the console.

## Changing it
### Modifying the structure of particle system sections
1. Update the `parts` array definition in `ParticleInspector`.
2. Ensure the corresponding section constants (`START_SECTIONS`, `EMISSION_SECTIONS`, etc.) are correctly imported from `./particle-fields`.
3. Verify that the associated UI components (e.g., `BurstList`, `SubEmitterList`) correctly handle the data structure provided by the section.

### Changing how texture URIs are updated
1. Modify the logic within `setImage` or `setTrailImage` to use a different property on the `BehaviourTarget` or to handle the `TextureChoice` differently.
2. Ensure that `this.editor.sceneEdited.emit()` is called after any modification to maintain synchronization with the editor state.

## Contracts & pitfalls
- The `system` Input must be provided (`required: true`) for the inspector to function.
- The component relies on `ParticleMeshes.all` containing all possible primitives indexed by their value.
- Changes to `ParticleSystemBehaviour` properties must be reflected via `this.target.set()` to ensure the underlying system state is updated and `editor.sceneEdited` is emitted.
- The `useMesh` method relies on the success of `this.system.useMeshUri(uri)`; failure results in a console error but does not halt the component's operation.

## Configuration
No configuration.
