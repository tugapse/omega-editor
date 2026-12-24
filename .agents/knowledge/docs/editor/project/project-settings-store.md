# ProjectSettingsStore (`src/editor/project/project-settings-store.ts`)

This class manages the persistence layer for project settings, reading and writing `ProjectSettings` data to the underlying asset system based on a project ID.

## Look here to
- How do I retrieve the current settings for a project, including its file path?
- Where is the default path used when saving project settings?
- How is the settings file located within the assets for a given project ID?
- What happens if no settings file exists for a project?

## Not here
- The structure or default values of settings: defined in [runtime/project-settings.md].
- The low-level mechanics of uploading or listing assets: handled by [app/api/services/asset.service.md].
- The specific format of the settings data structure: defined in [runtime/project-settings.md].

## How it works
### Reading project settings
1. `read(projectId)` calls `this.assets.listAssets(projectId)` to find asset metadata for the project.
2. `ProjectSettingsDocument.find(assets)` searches the assets for the relevant settings file.
3. If no file is found, it returns default settings (`ProjectSettingsData.defaults()`) with a null path.
4. If a file is found, `this.assets.getTextAssetContent(projectId, file.id)` fetches the file content.
5. `ProjectSettingsDocument.read(text)` parses the content into `ProjectSettings`, and the path is returned.

### Writing project settings
1. `write(projectId, settings, path)` determines the file path, defaulting to `ProjectSettingsDocument.PATH`.
2. The `settings` object is serialized using `ProjectSettingsDocument.write(settings)` into a JSON string.
3. A `File` object is constructed using this content and the provided path.
4. `this.assets.uploadAsset(projectId, file, path.slice(0, cut), 'project')` uploads the file to the asset service.

## Changing it
### Changing the default save path
1. Modify the constant used in `ProjectSettingsDocument.PATH` within [runtime/project-settings.ts] if you want to change the default location.
2. If you need to change how the path is constructed during writing, modify the logic inside `write` in this file.

### Customizing file location during write
1. Call `write(projectId, settings, customPath)` and ensure `customPath` is correctly formatted for the asset service.
2. If the path logic (e.g., stripping leading slashes) needs adjustment, modify the path manipulation in `write`.

## Contracts & pitfalls
- The `read` method assumes that if `ProjectSettingsDocument.find(assets)` returns no file, the project is considered "3D" (i.e., settings-less).
- The `write` method relies on `ProjectSettingsDocument.write(settings)` producing valid JSON that the asset service can handle.
- The path returned by `read` has leading slashes stripped (`.replace(/^\/+/, '')`).
- The `write` method assumes the asset service can handle the provided `path` structure for uploading.

## Configuration
No configuration.
