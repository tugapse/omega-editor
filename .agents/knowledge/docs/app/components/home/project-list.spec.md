# ProjectListSpec (`app/components/home/project-list.spec.ts`)

This file contains the unit tests for components related to listing and managing projects, including sorting, filtering, scene selection, and name validation.

## Look here to
- verify the sorting logic for `ProjectList.sort` based on 'recent', 'name', or 'created' criteria.
- check how `ProjectList.toContinue` handles project continuation logic, especially with archived status.
- confirm the behavior of `ProjectList.sceneToOpen` when project settings or scene lists are provided.
- test the name validation rules enforced by `ProjectNames.projectError` for project names.
- validate scene naming conventions and conflict checking using `ProjectNames.sceneFile` and `ProjectNames.sceneError`.
- review the time difference calculations performed by `ProjectCard.relativeTime`.

## Not here
- The definition of the `ProjectResponse` model structure, which is imported from `../../api/models/omega-api.models`.
- The implementation details of `ProjectList` or `ProjectNames`, which are being tested.
- The logic for generating initials, which is tested in `ProjectCard.initials`.

## How it works
### Testing sorting and continuation
1. Input a set of mock projects (a, b, c) and an opened project object.
2. Call `ProjectList.sort` with criteria ('recent', 'name', 'created') to verify the resulting order of IDs.
3. Call `ProjectList.lastActivity(b)` to verify the returned timestamp matches the project's `updatedAt`.
4. Call `ProjectList.toContinue` with a set of projects to verify which project ID is returned based on continuation rules.

### Testing filtering
1. Input a set of projects including one marked as 'archived'.
2. Call `ProjectList.filter` with a search term to verify only matching IDs are returned.
3. Call `ProjectList.filter` with empty or specific parameters to test inclusion/exclusion logic.

### Testing scene selection and summary
1. Provide a project and an array of scene objects.
2. Call `ProjectList.sceneToOpen` to determine the correct scene ID based on scene update times or explicit settings.
3. Call `ProjectList.summary` with a project and a formatting function to verify the generated summary string based on project stats.

### Testing name validation
1. Call `ProjectNames.projectError` with invalid inputs (empty string, name conflict) against a list of existing projects.
2. Call `ProjectNames.projectError` with valid inputs to ensure no error is returned.

### Testing scene naming
1. Call `ProjectNames.sceneFile` to verify correct file extension addition or preservation.
2. Call `ProjectNames.sceneError` to check for name conflicts against existing scene files.
3. Call `ProjectNames.freeCopy` to verify the generation of unique names when conflicts exist.

### Testing time difference
1. Instantiate a `Date` object for the current time (`now`).
2. Call `ProjectCard.relativeTime` with a past timestamp and `now` to verify the returned relative time string (e.g., '5 min ago', 'yesterday').

## Changing it
### Modifying sorting criteria
1. Update the mock data setup in the test suite to include new project states or properties relevant to the new sorting logic.
2. Adjust the expected output arrays in the `it('sorts by last activity...')` block to reflect the new sorting behavior.

### Testing new filtering logic
1. Add a new test case within `it('filters by name and description...')` that specifically targets the new filtering condition (e.g., filtering by status).
2. Ensure the mock data setup includes an example project that triggers the new filter path.

## Contracts & pitfalls
- The mock function `project` assumes a specific structure for `ProjectResponse`, including fixed values for `ownerId` ('u') and default settings (`environment: 'development', version: '1.0.0'`).
- `ProjectList.toContinue` relies on specific properties (`lastOpenedAt`, `lastSceneId`, `status`) being present or absent on the input objects to determine continuation.
- `ProjectCard.relativeTime` has specific hardcoded time thresholds (e.g., 5 minutes, 3 hours, 1 day) that define its output strings.
- `ProjectNames.freeCopy` relies on the input list of existing names to generate a unique, sequential name.

## Configuration
No configuration.
