# TemplateGroups (`app/components/home/template-groups.ts`)

This file defines the structure for grouping project templates into 'template' and 'example' categories and provides a static method to organize a list of templates accordingly.

## Look here to
- How to structure the output when grouping templates into 'template' and 'example' categories?
- Where is the logic to separate templates that are marked as 'example' from others?
- How to create the `TemplateGroup` structure from a raw list of `ProjectTemplate` objects?

## Not here
- The definition of `ProjectTemplate`: found in [../../api/models/omega-api.models](/ai/api/models/omega-api.models.md).

## How it works
### Creating Template Groups
1. Call `TemplateGroups.of(templates: readonly ProjectTemplate[])` with an array of `ProjectTemplate` objects.
2. The function filters the input array into two subsets: one where `t.category` is not 'example' (the 'template' group) and one where `t.category` is 'example' (the 'example' group).
3. It constructs two `TemplateGroup` objects based on these filtered lists.
4. It returns only those groups where the `templates` array is not empty.

## Changing it
### Modifying template categorization logic
1. Adjust the `isExample` predicate within `TemplateGroups.of` if the definition of an "example" template changes.
2. If a new category needs to be supported, modify the structure of `TemplateGroup` and update the filtering logic in `TemplateGroups.of`.
3. Ensure the input `templates` array adheres to the structure defined by `ProjectTemplate` from [../../api/models/omega-api.models](/ai/api/models/omega-api.models.md).

## Contracts & pitfalls
- The static method `TemplateGroups.of` assumes that templates without a category (an older API format) are treated as starting points and placed in the 'template' group.
- The returned array will only contain groups that possess at least one template.

## Configuration
No configuration.
