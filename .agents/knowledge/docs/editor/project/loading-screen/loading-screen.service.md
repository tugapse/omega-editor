# LoadingScreenService (`src/editor/project/loading-screen/loading-screen.service.ts`)

This service generates and registers a default loading scene and texture asset within a specified project.

## Look here to
- change the default filename or path of the generated loading scene
- update the fallback logic when the default loading texture fails to upload
- modify the `LoadingScene` structure or default properties assigned during creation
- troubleshoot issues with `asset://` URI generation for project-specific loading resources

## Not here
- Fetching or managing project settings: handled in `src/runtime/loading-settings.ts`.
- Low-level asset upload protocols or metadata handling: performed by `src/app/api/services/asset.service.ts`.
- Global URL resolution: managed via `src/app/app-url.ts`.

## How it works

### Creating a loading scene
1. `create()` initiates by attempting to upload a default `Loading.webp` asset via `picture()`.
2. `picture()` fetches the static bitmap from `AppUrl.to('assets/loading/bit.webp')` and triggers `upload()` using the `AssetService`.
3. If the image upload fails, `picture()` logs a warning and returns `null`, allowing the process to continue without an image.
4. `create()` constructs a JSON object using `LoadingScene.file()` (embedding the asset URI if available).
5. The JSON is converted to a `File` object and uploaded to the `SCENES` directory with a `rename` strategy.
6. The resulting asset URI is returned to the caller.

## Changing it
### Updating the default loading image
1. Replace `assets/loading/bit.webp` with the new file in the static assets directory.
2. Update the filename/type strings in `picture()` if the new format is not `webp`.
3. Verify that `AssetService` supports the new MIME type for the `upload` call.

### Modifying the loading scene JSON structure
1. Edit the generation logic in `create()`.
2. Ensure the object passed to `LoadingScene.file()` conforms to the schema expected by the project's runtime loading system.

## Contracts & pitfalls
- **Naming Conflicts**: The `upload()` method explicitly uses the `rename` strategy; it will not overwrite existing files but will generate new versions if a collision occurs.
- **Fail-safe**: The service is designed to be resilient; failure to upload the loading texture does not crash the scene creation process, resulting in a scene without a background image.
- **Pathing**: Assets are hardcoded to `Scenes/` and `Textures/` folders; do not modify these constants without checking if the project loader expects these specific paths.

## No configuration.
