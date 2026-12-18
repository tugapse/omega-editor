# EditorHostService (`editor/core/editor-host.service.ts`)

This service provides an interface (`EditorHost`) and a mechanism (`EditorHostService`) for other parts of the application, such as menus, to interact with the currently active editor instance.

## Look here to
- How do I check if the editor is currently playing or paused?
- Where can I access the active editor instance from the service?
- How do I trigger a save operation from an external component?
- How do I signal that a build dialog is open over the editor?

## Not here
- The definition of `ProjectResponse`: See [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The implementation details of `saveSceneToApi()`: This is defined on the `EditorHost` interface, not implemented here.

## How it works
### Accessing the Editor Host
1. The `EditorHostService` maintains a `host` property, which is set to the active editor instance (or `null` if none is open).
2. The `building` signal tracks the `ProjectResponse` associated with an open build dialog.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `host` property must be correctly set to the active editor instance when it becomes available, and set to `null` when it closes.
- The `building` signal must be updated when a build dialog opens or closes to reflect the correct `ProjectResponse`.

## Configuration
No configuration.
