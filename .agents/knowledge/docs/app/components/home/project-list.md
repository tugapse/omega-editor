# ProjectList (`app/components/home/project-list.ts`)

This file provides static utility methods for filtering, sorting, summarizing, and determining the default scene for a collection of projects based on `ProjectResponse` data.

## Look here to
- How do I filter projects by a search query while respecting the `showArchived` flag?
- What is the logic for determining the `lastActivity` time of a project?
- How can I implement custom sorting logic for the project list (e.g., by name or creation date)?
- Which projects should be prioritized for the "Continue Working" feature?
- How is the default scene selected when loading a project?

## Not here
- The structure of the project data itself: defined in `ProjectResponse` from [../../api/models/omega-api.models.md](/ai/api/models/omega-api.models.md).
- Internationalization lookups: handled by the `scoped` function from [../../../i18n/i18n.md](/ai/i18n/i18n.md).

## How it works
### Filtering projects
1. Call `ProjectList.filter(projects, query, showArchived)`:
2. Trim and lowercase the `query`.
3. Filter the input `projects` array, keeping a project if:
    a. It is not archived OR `showArchived` is true.
    b. The `query` is empty OR the project name/description contains the query.

### Sorting projects
1. Call `ProjectList.sort(projects, sort)`:
2. Create a copy of the input `projects` array.
3. If `sort` is "name", sort using `localeCompare` based on name.
4. If `sort` is "created", sort based on `createdAt` descending, falling back to name comparison.
5. If `sort` is "recent", sort based on `ProjectList.lastActivity` descending, falling back to name comparison.

### Determining scene to open
1. Call `ProjectList.sceneToOpen(project, scenes)`:
2. Attempt to find a scene matching `project.lastSceneId`.
3. If not found, attempt to find a scene matching `project.settings?.startScene`.
4. If still not found, sort all `scenes` by `updatedAt` descending and select the first element.
5. If all attempts fail, return `null`.

## Changing it
### Modifying the "Continue Working" criteria
1. Adjust the filtering logic within `ProjectList.toContinue` to change which fields must be present (`lastOpenedAt`, `lastSceneId`, `lastSceneName`).
2. If the prioritization logic needs to change (e.g., prioritize by update date instead of open date), modify the sorting function inside `ProjectList.toContinue`.

### Changing the default scene selection priority
1. Modify the conditional chain inside `ProjectList.sceneToOpen`.
2. If a new priority (e.g., based on file size) needs to be added, insert a new `scenes.find(...)` or sorting step before the existing fallbacks.

## Contracts & pitfalls
- `ProjectResponse` objects must conform to the structure expected by `isArchived` (i.e., have a `status` property).
- `ProjectList.lastActivity` relies on `lastOpenedAt` and `updatedAt` being valid ISO strings or empty strings; null/undefined values are handled by defaulting to `""`.
- `ProjectList.sort` relies on `createdAt` and `lastOpenedAt` being comparable strings for correct sorting behavior.
- `ProjectList.sceneToOpen` assumes that if `scenes` is provided, it contains all relevant scene metadata for the project.

## Configuration
No configuration.
