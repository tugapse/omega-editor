# InspectorTexts (`src/editor/inspectors/inspector-spec/inspector-texts.ts`)

This file provides a mechanism, `InspectorTexts`, to look up localized or default strings for inspector fields based on a defined namespace or field name.

## Look here to
- How to retrieve a localized label for a field name?
- Where is the logic for falling back to the field's native label if no translation exists?
- How to use `InspectorTexts` for a specific engine namespace?
- What is the default behavior for `tooltip` and `description` if no text is found?
- How to get the text for a header using `header()`?

## Not here
- The definition of `FieldSpec`: provided by `omega-game-engine`.
- The translation logic itself: handled by `i18n/i18n.ts` ([i18n/i18n.md]).
- The mapping from human-readable names to snake_case: handled by `FieldNames` from `./field-names`.

## How it works
### Instantiating InspectorTexts
1. An instance of `InspectorTexts` is created, optionally providing a `namespace` string.
2. If a `namespace` is provided, the internal `prefix` is set to `engine.<namespace>.`.
3. The constructor uses the `catalog` function (which wraps `i18n/i18n.ts`'s `hasText` and `translate`) as the default `lookup`.

### Retrieving a field label
1. The `label(name, field)` method is called.
2. It attempts to find the key `label.<snake_case_name>` using the internal `find` method.
3. If `find` returns a value, that value is returned.
4. Otherwise, it falls back to `field?.label`.
5. If both fail, it falls back to `FieldNames.title(name)`.

### Retrieving a field tooltip
1. The `tooltip(name, field)` method is called.
2. It attempts to find the key `title.<snake_case_name>` using `find`.
3. If found, it is returned.
4. Otherwise, it falls back to `field?.tooltip`.
5. If both fail, it returns an empty string `''`.

## Changing it
### Changing the default text lookup source
1. Modify the `catalog` function definition in `src/editor/inspectors/inspector-spec/inspector-texts.ts`.
2. If a custom lookup is needed, pass it to the `InspectorTexts` constructor, overriding the default `catalog`.

### Modifying the fallback for field descriptions
1. Change the logic within the `description(name, field)` method in `src/editor/inspectors/inspector-spec/inspector-texts.ts`.
2. Adjust the fallback chain: `this.find(...) ?? field?.description ?? ''`.

## Contracts & pitfalls
- The `find` method relies on the `prefix` being correctly constructed (`engine.<namespace>.`). If `namespace` is null/undefined, no lookup occurs via the prefix.
- `label` uses `FieldNames.title(name)` as the final fallback, which assumes a standard capitalization convention.
- `tooltip` defaults to an empty string `''` if no translation or field property is present.
- The `option` method uses `FieldNames.snake(name)` for key generation, which must match how enum names are structured elsewhere.

## Configuration
No configuration.
