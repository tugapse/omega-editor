# LoadingSettingsData (`src/runtime/loading-settings.ts`)

This component manages the parsing and resolution of "loading screen" settings for project scenes, mapping between human-readable names and internal asset identifiers.

## Look here to
- change how the system resolves the loading screen asset ID
- modify the validation rules for what constitutes a valid `asset://` URI
- adjust how the host decides if a specific scene should bypass the loading screen
- troubleshoot why a loading screen is not appearing for a specific scene

## How it works

### Parsing loading settings
1. `read(data)` consumes raw configuration input using `SettingValues`.
2. It validates the `scene` field against the `ASSET` regex pattern to ensure it is a valid UUID-based `asset://` string.
3. It sanitizes the `without` list by filtering out malformed URIs and enforcing uniqueness via `Set`.

### Resolving scene states
1. `screenName(settings, scenes)` extracts the asset ID from the settings and cross-references it with the provided `scenes` list to return the user-facing name.
2. `goesWithout(settings, scenes, name)` performs a lookup in the `scenes` list to find the ID corresponding to `name`, then checks if that ID exists in the `settings.without` list.

## Changing it
### Adding new validation criteria
- Update the `ASSET` regex constant to reflect new URI structures.
- Modify `read(data)` if the schema for `without` or `scene` changes (e.g., supporting local file paths or different protocols).

## Contracts & pitfalls
- **UUID requirement**: The `ASSET` regex strictly enforces a 36-character UUID format; any scene IDs not conforming to this will be rejected by `id()` and excluded by `read()`.
- **Case sensitivity**: IDs are normalized to lowercase during parsing and lookup; ensure that all external providers of scene IDs respect this casing.
- **Dependency**: The `without` list expects values formatted as `asset://<uuid>`. Direct scene IDs (names) will not match these entries unless converted via `uri()`.

## Configuration
No configuration.
