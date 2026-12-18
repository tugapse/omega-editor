# TemplateGroupsSpec (`app/components/home/template-groups.spec.ts`)

This file contains unit tests verifying the grouping logic implemented in `TemplateGroups` for organizing project templates.

## Look here to
- verify the ordering logic when grouping templates by category
- test how `TemplateGroups.of` handles templates lacking a category
- check the behavior of `TemplateGroups.of` when provided an empty array

## Not here
- The actual implementation of the grouping logic: located in `app/components/home/template-groups.ts`.
- The definition of `ProjectTemplate`: located in `../../api/models/omega-api.models`.

## How it works
### Testing grouping order and content
1. `TemplateGroups.of` is called with an array of `ProjectTemplate` objects.
2. The test asserts that the resulting groups are ordered such that 'template' categories appear before 'example' categories.
3. The test further asserts that within each category, the templates appear in the order they were provided to `TemplateGroups.of`.

### Testing category handling and empty input
1. `TemplateGroups.of` is called with a single template lacking a category.
2. The test asserts that the resulting group's category is 'template' and that empty groups are excluded.
3. `TemplateGroups.of` is called with an empty array, resulting in an empty array of groups.

## Changing it
### Adjusting template grouping behavior
1. Modify the input array passed to `TemplateGroups.of` in the test case.
2. Update the expected output assertion to reflect the new grouping or ordering logic.
3. If changing the underlying logic, modify `app/components/home/template-groups.ts` and re-run tests.

## Contracts & pitfalls
- The test assumes `TemplateGroups.of` correctly groups templates based on the `category` property of `ProjectTemplate`.
- The test relies on the specific ordering ('template' before 'example') being enforced by the implementation.

## Configuration
No configuration.
