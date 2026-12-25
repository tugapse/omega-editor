# SpriteAnimatorInspector (`src/editor/inspectors/sprite-animator-inspector/sprite-animator-inspector.ts`)

This component is responsible for providing a UI inspector panel to configure the properties of a `SpriteAnimatorBehaviour` instance, including managing its animation clips.

## Look here to
- How to change the frame list format for a specific `SpriteClip`
- Where to modify the logic for adding a new animation clip
- How to set the default animation clip name for the animator
- Where to update the global animation speed setting
- How to handle invalid frame input for a clip
- How to change the component's change detection strategy

## Not here
- The definition of `SpriteAnimatorBehaviour` or `SpriteClip`: defined in `omega-game-engine`.
- The implementation of internationalization functions: handled by `i18n/i18n.md`.
- The structure of the behaviour panel itself: defined in [editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md).

## How it works
### Initialization and Input Binding
1. The component initializes by setting up the translation context using `scoped('editor.inspectors.sprite_animator_inspector')`.
2. The `SpriteAnimatorInspector` instance receives the `SpriteAnimatorBehaviour` via the `@Input() behaviour` setter.
3. Upon receiving the behaviour, the `badFrames` set is cleared, and the internal `animator` property is set.

### Clip Management Flow
1. To add a new clip, `add()` is called, which generates a unique name based on `tr('label.new_clip')` and appends a number, then appends a new clip object to `this.animator.clips`.
2. To remove a clip, `remove(clip)` filters the `this.animator.clips` array, and if the removed clip was the default, `this.animator.defaultClip` is cleared.
3. To rename a clip, `rename(clip, event)` reads the new name from the input element, updates `clip.name`, and updates `this.animator.defaultClip` if necessary.

### Property Setting Flow
1. To set frames, `setFrames(clip, event)` parses the input string using `FrameList.parse()`. If parsing fails, the clip is added to `this.badFrames`; otherwise, it is removed from `this.badFrames` and `clip.frames` is updated.
2. To set FPS, `setFps(clip, event)` reads the input as a number and updates `clip.fps` only if the value is greater than 0.
3. To set looping, `setLoop(clip, event)` reads the checked state of the input element and sets `clip.loop`.
4. To set the default clip, `setDefault(event)` reads the selected value from the HTMLSelectElement and sets `this.animator.defaultClip`.
5. To set global speed, `setSpeed(event)` reads the input as a number and updates `this.animator.speed` only if the value is greater than or equal to 0.

## Changing it
### Modifying Frame Parsing Logic
1. Locate `protected setFrames(clip: SpriteClip, event: Event): void`.
2. Modify the call to `FrameList.parse((event.target as HTMLInputElement).value)` to use a different parsing utility.
3. If the parsing logic changes, ensure the error handling (adding to `this.badFrames`) still correctly identifies invalid input.

### Changing Clip Naming Convention
1. Modify the `protected add(): void` method.
2. Change the logic that generates the name (`name = tr('label.new_clip'), n = 2; while (names.has(name)) name = `${tr('label.new_clip')} ${n++}`;`).
3. Ensure the new naming convention is compatible with how `rename` and `setDefault` interact with the clip names.

## Contracts & pitfalls
- The `behaviour` input must be provided (`required: true`).
- If `setFrames` fails to parse input, the clip is marked as bad via `this.badFrames`, which implies UI feedback is expected based on this set.
- Changing `this.animator.defaultClip` in `rename` or `remove` must correctly handle the transition to a new default or an empty string.
- The `setSpeed` logic requires the input value to be a non-negative number (`speed >= 0`).

## Configuration
No configuration.
