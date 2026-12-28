# ProjectList (`src/app/components/home/project-list.ts`)

This file provides static utility methods for filtering, sorting, summarizing, and determining the starting scene for projects based on `ProjectResponse` data.

## Look here to
- implement a new sorting criterion for projects beyond 'recent', 'name', or 'created'
- change the logic for determining the `sceneToOpen` priority order
- modify how projects are filtered when `showArchived` is set to true
- adjust the criteria for selecting projects via `toContinue`
- update the logic for calculating the project summary string using `summary`

## Not here
- API definitions for `ProjectResponse`: defined in `../../api/models/omega-api.models`.
- Internationalization context setup: handled by `scoped` from `../../../i18n/i18n`.

## How it works
### Filtering projects
1. The `filter` method takes projects, a `query`, and an optional `showArchived` flag.
2. It first checks if the project should be included based on `showArchived` and `isArchived`.
3. It then checks if the `query` is empty or if the project's name or description (if present) includes the trimmed, lowercased query.
4. The resulting array is returned.

### Sorting projects
1. The `sort` method copies the input array to avoid mutation.
2. If `sort` is "name", it sorts using `localeCompare` with base sensitivity.
3. If `sort` is "created", it sorts by `createdAt` descending, using name as a tie-breaker.
4. If `sort` is "recent", it sorts by `lastActivity` descending, using name as a tie-breaker.

### Determining scene to open
1. The `sceneToOpen` method attempts to find a scene matching `project.lastSceneId`.
2. If not found, it attempts to find a scene matching `project.settings?.startScene`.
3. If still not found, it sorts all scenes by `updatedAt` descending and selects the first one.
4. If all checks fail, it returns `null`.

### Determining main scene
1. The `mainScene` method attempts to find a scene matching `project.settings?.startScene`.
2. If not found, it sorts all scenes by `filename` ascending and selects the first one.
3. If all checks fail, it returns `null`.

## Changing it
### Modifying `toContinue` selection criteria
1. Update the filtering logic inside `toContinue` to include or exclude new properties on `ProjectResponse`.
2. Ensure the sorting logic remains consistent with the desired prioritization of projects.
3. No other files appear to need modification based on the current implementation.

### Changing `summary` output format
1. Modify the logic within `summary` to incorporate new project statistics from `project.stats`.
2. If new statistics are added, ensure the `formatBytes` function signature is compatible or update the caller's expectation.
3. No other files appear to need modification based on the current implementation.

## Contracts & pitfalls
- `ProjectResponse` objects must adhere to the structure expected by `isArchived` (i.e., having a `status` property).
- The `sort` method relies on `lastActivity` correctly resolving to an ISO string for accurate chronological sorting.
- `sceneToOpen` relies on `T` having an `id` and optionally `updatedAt`.
- `mainScene` relies on `T` having an `id` and `filename`.
- The `filter` method assumes `p.description` is either a string or null/undefined when checking for query inclusion.

## Configuration
No configuration.
