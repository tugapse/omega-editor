# String Extensions (`app/extensions/string-extensions.ts`)

This file extends the global String prototype to add a `capitalize` method, primarily utilized by inspectors' templates.

## Look here to
- How to ensure the `capitalize` method is available on all strings?
- Where is the `String.prototype.capitalize` function implemented?
- What is the exact logic for capitalizing the first letter of a string?

## Not here
- Logic for inspectors' templates: These templates use the method but are defined elsewhere.
- Other string manipulation utilities: This file only provides `capitalize`.

## How it works
### Defining capitalize method
1. Checks if `String.prototype.capitalize` is already defined.
2. If not defined, it assigns a function to `String.prototype.capitalize`.
3. The function takes `this` (the string instance), converts its first character to uppercase using `this.charAt(0).toUpperCase()`, and concatenates it with the rest of the string using `this.slice(1)`.

## Changing it
### Modifying capitalization logic
1. Locate the assignment to `String.prototype.capitalize`.
2. Adjust the logic within the function body to implement the desired capitalization rule (e.g., title casing, specific character handling).
3. No other files need to be changed as this is a direct prototype extension.

## Contracts & pitfalls
- The implementation relies on the global `String` prototype being available and modifiable.
- The method assumes the input string is not empty; if the string is empty, `this.charAt(0)` returns an empty string, resulting in an empty string return.
- The method is guarded by `if (!String.prototype.capitalize)` to prevent redefinition errors.

## Configuration
No configuration.
