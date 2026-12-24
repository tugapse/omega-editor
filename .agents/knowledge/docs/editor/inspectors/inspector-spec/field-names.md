# FieldNames (`editor/inspectors/inspector-spec/field-names.ts`)

This file provides static utility methods to transform programming identifier names (like camelCase or PascalCase) into human-readable titles and snake_case keys suitable for display or catalog indexing.

## Look here to
- change how a raw field name is converted into a display title
- generate a snake_case key from a given field name
- find the logic that converts `maxSpeed` to "Max Speed"
- modify the regex used for title casing logic

## Not here
- The definition of what a "field" is: handled by upstream inspection logic.
- How these transformed names are actually used in the UI or catalog: handled by components consuming this module.

## How it works
### Title Casing Flow
1. Input `name` (string) is processed by replacing underscores (`_+`) with spaces.
2. CamelCase transitions (`[a-z\d][A-Z]`) are converted to space-separated words.
3. Acronym transitions (`[A-Z]+[A-Z][a-z]`) are converted to space-separated words.
4. The resulting string is trimmed.
5. The final string is iterated, capitalizing the first letter of every word segment.

### Snake Casing Flow
1. Input `name` (string) is processed by inserting underscores before uppercase letters where transitions occur.
2. Acronym transitions are also handled by inserting underscores.
3. The entire string is converted to lowercase.
4. Non-alphanumeric characters are replaced with underscores.
5. Leading and trailing underscores are removed.

## Changing it
### Adjusting Title Casing Rules
1. Modify the regex patterns within `FieldNames.title` to change how camelCase or acronyms are split.
2. Test the transformation against edge cases like `HTTPResponseCode`.

### Modifying Snake Case Output
1. Alter the regex replacements within `FieldNames.snake` to change how separators are introduced or removed.
2. Ensure the final cleanup (`.replace(/^_+|_+$/g, '')`) still handles the desired boundary conditions.

## Contracts & pitfalls
- The `title` method assumes input names are generally structured (camelCase/PascalCase) and will produce a title based on the defined regex rules, even if the input is unusual.
- The `snake` method aggressively replaces non-alphanumeric characters with underscores, which might collapse intended separators if the input contains symbols other than underscores.

## Configuration
No configuration.
