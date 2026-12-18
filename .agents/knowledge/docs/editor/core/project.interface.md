# IProject (`editor/core/project.interface.ts`)

This interface defines the mandatory structure for any project object used throughout the editor, ensuring consistency for identification, scene context, and configuration access.

## Look here to
- What properties must a project object have to be considered valid in the editor?
- How should I access the unique identifier or scene name of a project?
- What is the expected shape of the project configuration settings?

## Not here
No relevant external dependencies are referenced in this file.

## How it works
Definitions only: no runtime flow. This file defines the structure of the `IProject` interface, which dictates that any implementing object must possess `id` (string), `scene` (string), and `config` (any), with an optional `name` (string).

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `id` and `scene` properties must always be present on any object conforming to `IProject`.
- The `config` property is typed as `any`, meaning external code must handle type safety for its contents.

## Configuration
No configuration.
