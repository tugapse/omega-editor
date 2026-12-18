# Sidebar (`editor/shell/sidebar/sidebar.ts`)

This component is responsible for displaying scene-related controls and information within the editor's sidebar, driven by an input `Scene` object.

## Look here to
- How do I pass a different scene object to the sidebar component?
- Where is the `SceneTree` component used within the sidebar structure?
- How can I modify the sidebar's rendering behavior based on the input `Scene`?

## Not here
- The detailed structure or logic of the scene tree itself ([editor/scene/tree/scene-tree.md](/editor/scene/tree/scene-tree.md)).
- The specific HTML template structure ([./sidebar.html](/editor/shell/sidebar/sidebar.html)).

## How it works
### Rendering the Sidebar
1. The `Sidebar` component receives a `Scene` instance via the `@Input() scene`.
2. The component renders its template, which utilizes the `SceneTree` component, passing the received `scene` context implicitly or explicitly via the template binding.

## Changing it
### Modifying Scene Context
1. Update the component usage in the parent template to provide a different `Scene` instance to the `editor-sidebar` selector.
2. Ensure the new `Scene` object conforms to the expected structure by the component's logic (though no internal logic is shown, the input contract must be met).

## Contracts & pitfalls
- The `scene` input must always be provided (`scene!: Scene;`).
- The component relies on the `SceneTree` component being available and correctly configured within its template.

## Configuration
No configuration.
