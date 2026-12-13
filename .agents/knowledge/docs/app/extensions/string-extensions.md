# String Extensions (`app/extensions/string-extensions.ts`)

This file extends the native JavaScript `String` prototype by adding a `capitalize()` method, primarily used by inspector templates.

## Look here to
- implement the `capitalize()` method on strings for use in templates
- ensure the `String.prototype.capitalize` method exists before use
- find where the `capitalize()` method is called within inspector templates

## Not here
- The full list of string manipulation functions available to the system.
- Logic for how inspector templates are rendered or invoked.

## How it works
### Defining String.prototype.capitalize
1. The code checks if `String.prototype.capitalize` is already defined.
2. If it is not defined, the function is added to `String.prototype`.
3. The function takes `this` (the string instance), capitalizes the first character (`this.charAt(0).toUpperCase()`), and concatenates it with the rest of the string (`this.slice(1)`).

## Changing it
### Modifying capitalization logic
1. Edit the function body assigned to `String.prototype.capitalize`.
2. Ensure the logic correctly handles empty strings if necessary (though the current implementation handles this by returning an empty string).

## Contracts & pitfalls
- The `capitalize()` method is added directly to `String.prototype`, which is a global modification.
- The implementation assumes the input string is not null or undefined when called via `this`.
- The method is intended for use by inspector templates.

## Configuration
No configuration.
