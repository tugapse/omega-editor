# SearchText (`src/editor/shared/search-text.ts`)

This file provides utility methods for performing case-insensitive and accent-insensitive text matching against a list of strings.

## Look here to
- how to normalize text for case and accent insensitive searching
- implement a search function that ignores case and diacritics
- check if any provided texts match a given search query
- find the implementation of `SearchText.plain`

## Not here
- The definition of the search box itself
- Logic for how the search results are displayed or used

## How it works
### Performing Plain Text Normalization
1. Call `SearchText.plain(text)`: The input `text` is normalized to NFD, all combining marks (`\p{M}`) are removed, and the result is converted to lowercase.
### Checking for Matches
1. Call `SearchText.matches(query, ...texts)`: The `query` is normalized using `SearchText.plain()`.
2. If the normalized `wanted` query is empty, the function immediately returns `true` (matches everything).
3. Otherwise, it iterates over the `texts` array, checking if any non-undefined text, when normalized, includes the `wanted` string.

## Changing it
### Changing the normalization algorithm
1. Modify the implementation within `SearchText.plain` to use a different Unicode normalization form or character replacement strategy.
2. Verify that `SearchText.matches` correctly handles the new output of `SearchText.plain`.

## Contracts & pitfalls
- `SearchText.plain` assumes standard JavaScript string methods are available for Unicode processing.
- `SearchText.matches` returns `true` if the `query` is empty, regardless of the content of `texts`.
- The matching logic relies on `String.prototype.includes` after normalization.

## Configuration
No configuration.
