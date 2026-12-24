# AnimatableFields (`src/editor/animation/model/animatable-fields.ts`)

This file defines the structure and logic for determining which properties on an entity, its components, and its behaviors are candidates for animation within the editor.

## Look here to
- How do I get a complete list of animatable properties for a `SceneEntity`?
- Which properties are automatically excluded from animation tracking?
- How are properties nested within plain objects (like shaders or materials) identified?
- What properties are considered "left out" of the animation system (e.g., internal state)?

## Not here
- The definition of `SceneEntity` or `EntityBehaviour` itself.
- The specific implementation of `omega-game-engine` components like `TRANSFORM_COMPONENT`.
- The logic for how animation tracks are actually applied or rendered.

## How it works
### Determining all animatable fields for an entity
1. Call `AnimatableFields.of(entity)` to start the process.
2. This gathers fixed fields from `TRANSFORM_COMPONENT` (`position`, `rotation`, `scale`).
3. It recursively finds properties within the entity itself using `AnimatableFields.within(entity, ...)`.
4. It filters entity behaviours, excluding those in `LEFT_OUT` and those already processed.
5. For each valid behaviour, it calls `AnimatableFields.ofBehaviour(b)` to find its animatable properties.
6. The final list is the concatenation of these three sources.

### Finding properties within a behaviour
1. `AnimatableFields.ofBehaviour(behaviour)` retrieves fields from the behaviour's inspector specification (`getInspectorSpec(behaviour).fields`).
2. It checks for `savedFields` on the behaviour to determine which properties to inspect.
3. It uses `AnimatableFields.within(behaviour, names)` to find properties on the behaviour object itself.
4. If the behaviour has a shader material, it recursively finds properties within the material object using `AnimatableFields.within(material, ...)`, prefixing them with `shader.material.`.
5. Each identified property is mapped to an `AnimatableField` structure.

### Recursive property traversal
1. `AnimatableFields.within(holder, names, depth)` iterates over specified `names` in the `holder` object.
2. It skips names starting with `_`, those in `NOT_ANIMATED`, or those listed in `_serializationIgnoreKeys`.
3. If a value is a `TrackBinding`, it is considered animatable if it's not a string.
4. If the value is a plain object and `depth` allows, it recursively calls `AnimatableFields.within` on the nested object, building dot-notation paths (e.g., `name.inner`).

## Changing it
### Excluding specific properties from animation tracking
1. Modify the `NOT_ANIMATED` Set in `src/editor/animation/model/animatable-fields.ts` to include the new property name.
2. If the property is part of a component, ensure the component definition in `omega-game-engine` reflects this exclusion if necessary.

### Adding new properties to the base entity animation list
1. Modify the array inside `AnimatableFields.of(entity)` in `src/editor/animation/model/animatable-fields.ts` to include the new property name alongside `'position'`, `'rotation'`, and `'scale'`.

## Contracts & pitfalls
- Properties listed in `NOT_ANIMATED` will never be tracked for animation, regardless of their type or location.
- `LEFT_OUT` contains behaviours whose internal state or movement logic is considered outside the scope of editor animation tracking.
- The `within` method only traverses plain objects (`Object.getPrototypeOf(value) === Object.prototype`); classes or instances of custom types will not be traversed recursively unless they are explicitly handled by `TrackBinding.valueOf`.
- The depth limit (`DEPTH = 2`) in `AnimatableFields.within` restricts deep traversal of nested plain objects.

## Configuration
No configuration.
