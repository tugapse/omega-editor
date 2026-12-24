# TemplateDimensions (`src/app/components/home/template-dimensions.ts`)

This file provides static utility methods for determining if a `ProjectTemplate` is suitable for a 2D or 3D project based on its defined dimension.

## Look here to
- Determine if a `ProjectTemplate` is inherently 2D, 3D, or both.
- Filter a list of templates to only include those matching a specific `ProjectDimension`.
- Find the suggested `ProjectDimension` based on a given template.
- Check if a specific `ProjectTemplate` is compatible with a given `ProjectDimension`.

## Not here
- The definition of `ProjectTemplate` structure: defined in `../../api/models/omega-api.models`.
- The definition of `ProjectDimension`: defined in `src/runtime/project-settings`.

## How it works
### Determining Template Suitability
1. Call `TemplateDimensions.of(template)`: Checks the `dimension` property of the template; defaults to '3d' if `dimension` is null/undefined.
2. Call `TemplateDimensions.fits(template, dimension)`: Determines if the template's determined dimension ('2d', '3d', or 'both') matches the input `dimension` or if the template is 'both'.
3. Call `TemplateDimensions.filter(templates, dimension)`: Iterates over the input `templates` array, applying `TemplateDimensions.fits` to each element, and returns the filtered subset.
4. Call `TemplateDimensions.suggested(template)`: Checks if the template exists and if `TemplateDimensions.of(template)` returns '2d'; returns '2d' if true, otherwise returns '3d'.

## Changing it
### Adjusting the default dimension for templates
1. Modify the logic within `TemplateDimensions.of` to change the default return value when `template.dimension` is null.
2. Verify that any calling code relying on the '3d' default is updated if the default is changed.

## Contracts & pitfalls
- `TemplateDimensions.of` assumes that if `template.dimension` is not explicitly set, the template is intended for 3D projects ('3d').
- `TemplateDimensions.suggested` returns '3d' if the template is undefined or if its dimension is not explicitly '2d'.
- The `filter` method relies on the correctness of `TemplateDimensions.fits` to correctly subset the input array.

## Configuration
No configuration.
