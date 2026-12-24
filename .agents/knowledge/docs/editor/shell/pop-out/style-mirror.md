# StyleMirror (`src/editor/shell/pop-out/style-mirror.ts`)

This class maintains synchronization of CSS styles and classes between a source document and a target document, ensuring the target reflects changes in the source.

## Look here to
- How to stop the style mirroring process cleanly?
- Where is the interval check frequency for style updates defined?
- How to ensure styles are copied when they are added dynamically via JavaScript?
- What is the mechanism for copying attributes like 'class' and 'style' between documents?

## Not here
- The definition of `Element` or `Document` types.
- The logic for how `HTMLLinkElement`s are handled beyond setting the `href`.

## How it works
### Initialization and Observation
1. The `StyleMirror` constructor initializes by calling `this.sync()` immediately.
2. It sets up a `MutationObserver` on `source.head` and `source.body` to watch for structural and attribute changes.
3. It sets up a `setInterval` timer that calls `this.sync()` every `RULES_CHECK_MS` (1000ms).

### Synchronizing Styles and Classes
1. The `sync()` method iterates over 'class' and 'style' attributes, calling `StyleMirror.copyAttribute` for both `source.body` to `target.body` and `source.documentElement` to `target.documentElement`.
2. It gathers all `<style>` and `<link rel="stylesheet">` elements present in the source using `source.querySelectorAll`.
3. It checks the internal `this.copies` map: if a source element is no longer present in the source DOM, it is removed from the map and its copy is removed from the target.
4. For every element present in the source, `this.copy(element)` is called to ensure its styles are mirrored.

### Copying a Single Element
1. `this.copy(element)` checks if the element is a `HTMLLinkElement`; if so, it calls `this.add(element, 0)` if not already tracked.
2. If it is an `HTMLStyleElement`, it retrieves the rule count (`rules`) and checks if the element is already tracked in `this.copies`.
3. It constructs the text content for the copy, prioritizing `style.textContent` but falling back to concatenating `cssText` from `cssRules`.
4. If the element is new, or if the rule count or text content differs from the tracked state, a copy is created/updated via `this.add()`.

### Adding a New Style Element
1. `this.add(element, rules)` creates a clone of the source element using `this.target.importNode()`.
2. If the element is a `HTMLLinkElement`, its `href` is set on the copy.
3. The copy is appended to `this.target.head`.
4. The source element and its new copy are recorded in `this.copies`.

## Changing it
### Adjusting the style synchronization frequency
1. Modify the constant `RULES_CHECK_MS` at the top of the file to change the polling interval.
2. If a different interval is required, ensure the change is reflected in the `setInterval` call within the constructor.

## Contracts & pitfalls
- The `MutationObserver` is configured to watch for `childList`, `subtree`, and `characterData` on the source head, and `attributes` (specifically 'class' and 'style') on the source body and document element.
- The `sync()` method relies on iterating through `this.copies` to prune elements that have been removed from the source DOM.
- When copying styles, the logic prioritizes `style.textContent` over iterating through `cssRules` for determining content equality.
- The `HTMLLinkElement` copy only sets the `href` and relies on the target document's mechanism to load external stylesheets.

## Configuration
No configuration.
