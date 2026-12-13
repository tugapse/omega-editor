# home-utils.spec.ts (`src/app/components/home/home-utils.spec.ts`)

This file contains unit tests for the utility functions within `home-utils`, verifying sorting, filtering, scene selection, naming conventions, and time calculations.

## Look here to
- verify the expected sorting order when using `sortProjects` by 'recent', 'name', or 'created'
- test the logic of `continueProjects` to determine which projects should be shown
- check how `sceneToOpen` selects the next scene based on project settings or last activity
- confirm the constraints enforced by `projectNameError` for project naming
- validate the file naming conventions implemented by `sceneFileName` and `freeCopyName`
- ensure `relativeTime` calculates time differences correctly for various time spans

## Not here
- The actual implementation of the utility functions themselves (see `src/app/components/home/home-utils.ts`).
- The definition of the `ProjectResponse` model (see `../../api/models/omega-api.models`).

## How it works
### Testing Project Sorting
1. Input an array of project objects (e.g., `[opened, b, c]`).
2. Call `sortProjects` with a sorting key ('recent', 'name', or 'created').
3. Assert the resulting order of project IDs matches the expected sequence based on the chosen key.

### Testing Project Filtering
1. Input an array of project objects, potentially including archived ones.
2. Call `filterProjects` with a search term and an optional flag to include archived projects.
3. Assert the length or IDs of the returned array match the filter criteria.

### Testing Scene Selection and Summary
1. Call `sceneToOpen` providing a project and a list of available scenes.
2. Assert the returned scene ID matches the expected logic (e.g., based on `startScene` setting or latest `updatedAt`).
3. Call `projectSummary` providing a project and a formatting function.
4. Assert the resulting summary string matches the expected format based on the project's stats.

### Testing Naming and Time Utilities
1. Call `projectNameError` with a proposed name and existing project list.
2. Assert the function returns `true` if the name is invalid (e.g., empty, too long, or already exists).
3. Call `sceneFileName` or `sceneDisplayName` to verify correct file/display name transformations.
4. Call `relativeTime` with two timestamps and a reference date.
5. Assert the returned string matches the expected relative time description.

## Changing it
### Adjusting Sorting Logic
1. Modify the test data setup within `describe('home-utils', ...)` to reflect new project states.
2. Update the expected results in the `it('sorts by last activity...')` block to match the desired new sorting outcome.

### Changing Filtering Behavior
1. Modify the test data setup within `describe('home-utils', ...)` to include new project statuses or names.
2. Adjust the expected length or IDs in the `it('filters by name and description...')` block if the filtering logic needs to change its inclusion criteria.

## Contracts & pitfalls
- The test suite relies on the `project` helper function correctly constructing a `ProjectResponse` object with default settings (`environment: 'development', version: '1.0.0'`).
- `sortProjects` expects specific keys ('recent', 'name', 'created') to be passed for correct ordering.
- `sceneToOpen` relies on the presence of `lastSceneId` or `settings.startScene` to override default scene selection logic.
- `projectNameError` assumes a maximum name length of 100 characters based on the test case `x.repeat(101)`.

## Configuration
No configuration.
