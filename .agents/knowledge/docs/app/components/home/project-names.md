# ProjectNames (`src/app/components/home/project-names.ts`)

This file provides static utility methods for validating, formatting, and generating unique names for projects and scenes within the application.

## Look here to
- validate a user-proposed project name against existing projects
- check if a scene name conflicts with existing scene file names
- convert a scene name string into its required file name format
- generate a unique, non-colliding name when a base name is already taken
- find the logic for checking project name uniqueness while excluding the current user's project

## Not here
- The definition of `ProjectResponse` structure: found in [../../api/models/omega-api.models.md](/ai/api/models/omega-api.models.md).
- The translation mechanism or scope definition: found in [i18n/i18n.md](/ai/i18n/i18n.md).

## How it works
### Validating Project Name
1. `ProjectNames.projectError` takes `name`, `projects`, and optional `selfId`.
2. It trims the name; if empty, it returns the translation for "error.project_name_empty".
3. It checks if the trimmed name length exceeds 100 characters, returning the translation for "error.project_name_too_long" if true.
4. It checks if any project in the `projects` array matches the name (case-insensitive) unless the project ID matches `selfId`. If a match is found, it returns the translation for "error.project_name_exists".
5. If all checks pass, it returns `null`.

### Formatting Scene Names
1. `ProjectNames.sceneFile` takes a `name`.
2. It checks if the name ends with ".scene" (case-insensitive) using a regex.
3. If it ends with ".scene", it returns the name as is; otherwise, it appends ".scene" to the trimmed name.
4. `ProjectNames.sceneDisplay` takes a `fileName` and removes the ".scene" extension (case-insensitive) using regex.

### Validating Scene Name
1. `ProjectNames.sceneError` takes `name` and `taken` (array of existing scene file names).
2. It trims the name and checks if it is empty or exactly ".scene", returning the translation for "error.scene_name_empty" if true.
3. It checks if the name contains invalid filesystem characters (`\`, `/`, `<`, `>`, `:`, `"`, `|`, `?`, `*`). If so, it returns the translation for "error.scene_name_invalid_chars_2".
4. It converts the proposed name to its file format using `ProjectNames.sceneFile(n)` and converts it to lowercase.
5. It checks if this resulting file name exists in the `taken` array (case-insensitive). If found, it returns the translation for "error.scene_name_exists".
6. If all checks pass, it returns `null`.

### Generating Free Copy Name
1. `ProjectNames.freeCopy` takes a `base` name and an array of `taken` names.
2. It creates a `Set` of all `taken` names converted to lowercase for efficient lookup.
3. It checks if the lowercase `base` name is already in the set. If not, it returns the original `base`.
4. If it exists, it enters an infinite loop, incrementing a counter `i` starting from 2.
5. It constructs a `candidate` name (e.g., "Base 2").
6. It checks if the lowercase `candidate` is in the set; if not, it returns the `candidate` and breaks the loop.

## Changing it
### Adjusting Project Name Length Limit
1. Modify the length check inside `ProjectNames.projectError` to change the maximum allowed length (currently 100).
2. If the limit changes, ensure the corresponding error message key in the translation files (referenced by `tr("error.project_name_too_long")`) is updated or validated.

### Changing Scene Name Validation Rules
1. Modify the regex test inside `ProjectNames.sceneError` to allow or disallow specific characters in the scene name.
2. If the allowed characters change, update the error message key referenced by `tr("error.scene_name_invalid_chars_2")` in the translation source.

## Contracts & pitfalls
- `ProjectNames.projectError` assumes that `projects` contains valid `ProjectResponse` objects with `id` and `name` properties.
- `ProjectNames.sceneError` assumes that the `taken` array contains strings representing existing scene file names (including the `.scene` extension).
- `ProjectNames.freeCopy` relies on the input `taken` array being comprehensive for the scope it is used in; if it misses a name, the generated copy might collide.
- The uniqueness checks for both projects and scenes are case-insensitive.

## Configuration
No configuration.
