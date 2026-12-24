# InspectedBehaviour (`editor/inspectors/behaviour-inspector/inspected-behaviour.ts`)

This file defines the structure for inspecting a behaviour and provides an Angular InjectionToken to supply the context of the behaviour being inspected to nested inspectors.

## Look here to
- How do I pass the current behaviour context to nested inspectors?
- What structure must an object have to be considered an `InspectedBehaviour`?
- Where is the `INSPECTED_BEHAVIOUR` token used to provide behaviour context?

## Not here
- The definition or implementation of the behaviour itself.
- The logic for how the behaviour is inspected or rendered.

## How it works
Definitions only: no runtime flow. This file defines the `InspectedBehaviour` interface, which wraps an unknown behaviour, and exports the `INSPECTED_BEHAVIOUR` InjectionToken used to provide this context.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `behaviour` property within `InspectedBehaviour` must be of type `unknown` as its specific type is determined by the context providing the token.
- Consumers of `INSPECTED_BEHAVIOUR` must correctly handle the `InspectedBehaviour` structure.

## Configuration
No configuration.
