# AssetFormat (`src/editor/assets/explorer/asset-format.ts`)

This file provides static utility methods for formatting raw byte counts into human-readable size strings and converting ISO date strings into localized, readable formats.

## Look here to
- change how byte sizes are formatted (e.g., precision, units)
- alter the date formatting style when converting ISO strings
- modify the fallback behavior for invalid date inputs
- adjust the logic for calculating the appropriate unit for byte sizes

## Not here
- Asset loading or file system interaction: handled elsewhere.
- Core asset structure definitions: handled elsewhere.

## How it works
### Formatting byte size
1. Check if `bytes` is falsy; if so, return '0 B'.
2. Determine the appropriate unit index (`i`) by calculating the base-1024 logarithm of `bytes`, capped at the maximum available unit index.
3. Calculate the `value` by dividing `bytes` by $1024^i$.
4. Return a string combining the `value` and the unit from the `units` array, applying specific decimal formatting based on the magnitude of the value.

### Formatting date string
1. Check if `iso` is falsy; if so, return an empty string.
2. Attempt to create a `Date` object from the input `iso` string.
3. If `date.getTime()` is `NaN`, return the original `iso` string.
4. Otherwise, return the localized string representation using `toLocaleString` with specific date and time styles.

## Changing it
### Changing byte size precision
1. Modify the conditional logic within `AssetFormat.bytes` to change when `value.toFixed()` uses one decimal place versus zero.
2. Update the `units` array in `AssetFormat.bytes` if new storage units (e.g., TiB) need to be supported.
3. Verify that the logic correctly handles the transition between units (e.g., KB to MB).

### Changing date formatting style
1. Modify the options object passed to `date.toLocaleString` within `AssetFormat.date` to change `dateStyle` or `timeStyle`.
2. Test the change against various known ISO date string inputs to ensure localization is correct.

## Contracts & pitfalls
- `AssetFormat.bytes` assumes input `bytes` is a non-negative number; falsy inputs default to '0 B'.
- `AssetFormat.date` relies on the browser/runtime's `Date` constructor successfully parsing the ISO string; invalid inputs result in the original string being returned.
- The unit calculation in `AssetFormat.bytes` is based strictly on powers of 1024.

## Configuration
No configuration.
