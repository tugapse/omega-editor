# ReflectionProbeInspector (`editor/inspectors/reflection-probe-inspector/reflection-probe-inspector.ts`)

This component is responsible for displaying and managing the editable properties of a `ReflectionProbe` within the editor interface.

## Look here to
- How to display the properties of a `ReflectionProbe` in the inspector panel.
- Where to check if reflection probes are active based on the current `EngineQuality`.
- How to bind an external `ReflectionProbe` object to this inspector component.

## Not here
- The definition of `ReflectionProbe` or `EngineQuality` itself (see `omega-game-engine`).
- The implementation details of the `BehaviourPanel` ([editor/inspectors/behaviour-panel/behaviour-panel.md]).
- The translation keys used for the inspector (see `i18n/i18n.md`).

## How it works
### Initialization and Input Binding
1. The component receives a `ReflectionProbe` instance via the `@Input() probe` setter.
2. Upon receiving the probe, the setter initializes an internal `BehaviourTarget` using `new BehaviourTarget(probe)`, storing it in `this.target`.
3. The public `probe` getter then returns the underlying `ReflectionProbe` from `this.target.behaviour`.
4. The `off` getter checks `EngineQuality.reflections` against `ReflectionQuality.Probes` to determine if probes are currently disabled in the engine settings.

## Changing it
### Modifying the displayed properties
1. Update the `PROBE_SECTIONS` constant in `./probe-fields` to include new fields.
2. Ensure the corresponding UI elements in `./reflection-probe-inspector.html` are wired up to use the new fields.
3. Verify that the `BehaviourPanel` ([editor/inspectors/behaviour-panel/behaviour-panel.md]) correctly handles the data structure for the new fields.

## Contracts & pitfalls
- The `probe` input must be provided (`required: true`).
- The component relies on `BehaviourTarget` correctly wrapping and exposing the `ReflectionProbe` data.
- The `off` getter's boolean output dictates whether the inspector should display probe-related controls, relying on `EngineQuality` state.

## Configuration
No configuration.
