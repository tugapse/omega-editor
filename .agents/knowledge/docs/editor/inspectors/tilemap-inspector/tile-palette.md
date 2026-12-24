# TilePalette (`editor/inspectors/tilemap-inspector/tile-palette.ts`)

This class provides static utility methods for calculating the count and generating CSS styles for individual tiles within a tile set image palette.

## Look here to
- Determine the maximum number of tiles supported by the palette system.
- Calculate the effective tile count given a specific grid size (columns and rows).
- Generate the necessary CSS `background-size` and `background-position` for a tile at a specific index.
- Find the logic for how tile indices map to grid coordinates (column and row).

## Not here
- The definition or usage of the tile set image URL itself.
- The rendering logic that consumes the generated CSS styles.

## How it works
### Calculating Tile Count
1. Call `TilePalette.count(columns, rows)`: The function calculates the product of `columns` and `rows`, ensuring both are at least 1, and returns the minimum of this product and `TilePalette.MAX_TILES`.

### Generating Tile Style
1. Call `TilePalette.style(url, columns, rows, index)`:
    a. Calculates the effective column (`col`) and row (`row`) from the `index` using modulo (`% cols`) and integer division (`/ cols`).
    b. Calculates the percentage offsets (`x`, `y`) for `background-position` based on the tile's position within the grid, handling single-column or single-row cases to avoid division by zero.
    c. Returns a record containing the `background-image` (using the provided `url`), `background-size`, and `background-position` CSS properties.

## Changing it
### Adjusting Maximum Tile Limit
1. Modify the `static readonly MAX_TILES` constant within `TilePalette`.
2. Verify that any downstream consumers relying on this limit are updated if the change affects performance or UI constraints.

### Changing Tile Style Calculation Formula
1. Modify the calculation of `x` and `y` within `TilePalette.style`.
2. Ensure the logic correctly handles edge cases where `cols` or `rws` is 1, as this affects the percentage calculation for `background-position`.

## Contracts & pitfalls
- The `style` method assumes the provided `url` is a valid image source for the tile set.
- The calculation for `background-position` relies on the assumption that if `cols` or `rws` is 1, the offset should be 0%, which is implemented to prevent division by zero.
- `TilePalette.count` enforces a hard limit of 1024 tiles, regardless of the input grid size.

## Configuration
No configuration.
