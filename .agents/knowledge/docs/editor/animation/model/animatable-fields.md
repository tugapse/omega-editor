# AnimatableFields (`src/editor/animation/model/animatable-fields.ts`)

This file defines the structure and logic for determining which properties on an entity, its components, or its behaviours are eligible for animation tracking within the editor.

## Look here to
- How do I get a complete list of all animatable properties for a given `SceneEntity`?
- Where is the logic to exclude specific behaviours like `Animator` or `SpriteAnimatorBehaviour` from animation tracking?
- How are properties nested within plain objects (up to depth 2) identified for animation?
- What properties are explicitly excluded from animation tracking by default (e.g., `renderLayer`, `entityType`)?

## Not here
- The definition of `SceneEntity` or `EntityBehaviour` objects themselves.
- The specific implementation details of `omega-game-engine` components like `TRANSFORM_COMPONENT`.
- The logic for how animation tracks are actually applied or updated.

## How it works
### Determining all animatable fields for an entity
1. Call `AnimatableFields.of(entity)` to start the process.
2. It initializes the list with standard transform properties (`position`, `rotation`, `scale`) from `TRANSFORM_COMPONENT`.
3. It recursively finds properties on the entity itself using `AnimatableFields.within(entity, Object.keys(entity))`.
4. It filters entity behaviours, excluding those in `LEFT_OUT` and those already processed, before iterating over them.
5. For each valid behaviour, it calls `AnimatableFields.ofBehaviour(b)` to find its animatable properties.
6. The results from the entity, its own fields, and its behaviours are concatenated and returned.

### Finding animatable properties within a behaviour
1. `AnimatableFields.ofBehaviour(behaviour)` retrieves the inspector specification (`getInspectorSpec(behaviour)`) to determine hidden/enum fields.
2. It checks for saved fields (`behaviour.savedFields`) or uses `Object.keys(behaviour)` to get potential field names.
3. It filters these names based on inspector visibility and enum status.
4. It recursively finds properties within the behaviour object using `AnimatableFields.within(behaviour, names)`.
5. If the behaviour has a shader material, it also recursively finds properties within that material object, prefixing them with `shader.material.`.
6. All found properties are mapped to the `AnimatableField` structure, using the behaviour's class name as the component.

### Traversing nested object properties
1. `AnimatableFields.within(holder, names, depth)` iterates over specified `names` in the `holder` object.
2. It skips names starting with `_`, those in `NOT_ANIMATED`, or those listed in `_serializationIgnoreKeys`.
3. If a value is a `TrackBinding`, it is considered animatable if it's not a string.
4. If the value is a plain object and contains `'mode'` and `'curve'`, it registers the property as `${name}.value`.
5. If the value is a plain object and `depth` allows, it recursively calls `AnimatableFields.within` on the object, prefixing results with the current `name`.

## Changing it
### Excluding a new behaviour from animation tracking
1. Add the behaviour's class name to the `LEFT_OUT` set.
2. If the behaviour is complex, ensure it does not rely on properties that need to be tracked by default.

### Adding a new default animatable property to an entity
1. Modify the hardcoded array in `AnimatableFields.of(entity)` to include the new property name and `TRANSFORM_COMPONENT`.

### Allowing deep nesting for animation tracking
1. Increase the `DEPTH` constant value.
2. If the new nesting level requires specific handling (e.g., checking for a specific structure), modify the logic inside `AnimatableFields.within`.

## Contracts & pitfalls
- Properties listed in `NOT_ANIMATED` will never be tracked, regardless of their type or location.
- `AnimatableFields.within` only traverses plain objects (`Object.getPrototypeOf(value) === Object.prototype`).
- The recursion depth in `AnimatableFields.within` is capped at `DEPTH` (currently 2).
- Behaviours listed in `LEFT_OUT` are entirely ignored during the field discovery process.
- The logic for identifying animatable properties within a behaviour relies on `getInspectorSpec(behaviour)`; changes to this spec structure may require updates here.

## Configuration
No configuration.
