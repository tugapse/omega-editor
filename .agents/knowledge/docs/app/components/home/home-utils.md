# Home Utilities (`src/app/components/home/home-utils.ts`)

This file provides utility functions for manipulating, filtering, sorting, and summarizing project and scene data retrieved from the API.

## Look here to
- determine if a `ProjectResponse` object represents an archived project
- calculate the time since a project was last touched (opened or modified)
- filter a list of projects based on a search query and archive visibility
- sort projects by name, creation date, or last activity
- find the most appropriate scene to open within a project given a list of scenes
- generate a human-readable summary string for a project's statistics

## Not here
- API model definitions: These are imported from [../../api/models/omega-api.models](/api/models/omega-api.models.md).
- Internationalization setup: The translation mechanism is provided by [../../../i18n/i18n](/i18n/i18n.md).

## How it works
### Filtering Projects
1. `filterProjects` takes `projects`, `query`, and `showArchived`.
2. It trims and lowercases the `query`.
3. It filters the input array, keeping projects only if (`showArchived` is true OR the project is not archived) AND (the query is empty OR the project name/description includes the query).

### Sorting Projects
1. `sortProjects` takes `projects` and `sort` type (`'recent'`, `'name'`, `'created'`).
2. It creates a shallow copy of the projects array.
3. If `sort` is `'name'`, it sorts using `localeCompare` on the name.
4. If `sort` is `'created'`, it sorts by `createdAt` descending, falling back to name comparison.
5. If `sort` is `'recent'`, it sorts by `lastActivity` descending, falling back to name comparison.

### Finding Scene to Open
1. `sceneToOpen` attempts to find a scene in the provided `scenes` array based on a defined priority:
    a. Scene matching `project.lastSceneId`.
    b. Scene matching `project.settings?.startScene`.
    c. The most recently updated scene from the entire `scenes` array.
    d. Returns `null` if no scene matches any criteria.

### Relative Time Calculation
1. `relativeTime` takes an ISO string (`iso`) and an optional `now` Date object.
2. If `iso` is null/undefined or invalid, it returns `''`.
3. It calculates the difference in seconds (`s`).
4. It checks thresholds sequentially: less than 60s (just now), less than 60m (minutes ago), less than 24h (hours ago), 1 day (yesterday), less than 30 days (days ago).
5. If none of the above match, it returns the formatted date string.

## Changing it
### Modifying Project Filtering Logic
1. Adjust the logic inside `filterProjects` to change how `query` matching works (e.g., switching from `includes` to regex matching).
2. Ensure the `showArchived` flag correctly interacts with `isArchived(p)`.

### Changing Sorting Criteria
1. Modify the comparison functions within `sortProjects` for `'created'` or `'recent'` to use different fields or comparison logic.
2. Remember that `sortProjects` operates on a copy of the input array.

### Adjusting Scene Selection Priority
1. Modify the conditional chain within `sceneToOpen` to change the fallback order (e.g., prioritizing `startScene` over `lastSceneId`).

## Contracts & pitfalls
- `lastActivity` relies on `project.lastOpenedAt` and `project.updatedAt` being valid date strings; if both are null, it returns `''`.
- `relativeTime` returns `''` if the input ISO string cannot be parsed into a valid Date object.
- `projectNameError` relies on the `projects` array passed in containing all relevant projects for the check against `selfId`.
- `sceneNameError` assumes that `sceneFileName` correctly formats the name before checking against the `taken` list.

## Configuration
No configuration.
