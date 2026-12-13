# IProject (`editor/interfaces/project.interface.ts`)

This interface defines the structure for a project object used within the editor system.

## Look here to
- What properties must a project object have when passed around?
- How is the project's configuration data structured?
- Do I need to provide a name for a project?

## Not here
No relevant external dependencies are referenced in this file.

## How it works
Definitions only: no runtime flow. This file defines the contract for the `IProject` object structure.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `id` and `scene` properties must always be present on any object conforming to `IProject`.
- The `name` property is optional (`?`).
- The `config` property is typed as `any`, meaning external validation or structure enforcement is not provided here.

## Configuration
No configuration.
