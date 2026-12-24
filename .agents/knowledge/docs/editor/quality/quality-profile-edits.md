# QualityProfileEdits (`src/editor/quality/quality-profile-edits.ts`)

This file provides static methods for creating, modifying, renaming, and removing quality profiles within a `QualityProfileSet`.

## Look here to
- How do I add a new quality profile to an existing set, ensuring the name is unique?
- What is the process for renaming a quality profile while also updating the default starting profile?
- How can I remove a quality profile from a set, and what happens to the starting profile settings?
- Where do I apply new quality overrides to an existing profile?

## Not here
- The definition of `QualityOverrides` or `QualityProfileSet` is in `omega-game-engine`.
- The logic for cleaning overrides is handled by `PreviewQuality.clean` in `./preview-quality`.

## How it works
### Adding a profile
1. Call `QualityProfileEdits.add(set, name, overrides)`.
2. The method iterates starting from `n=2` to find the next available name if the provided `name` is already taken.
3. A new profile object is created with the determined unique name and overrides, and appended to `set.profiles`.
4. The new `QualityProfileSet` and the assigned name are returned.

### Renaming a profile
1. Call `QualityProfileEdits.rename(set, from, to)`.
2. The target name `to` is trimmed and checked for emptiness or existence in `set.profiles`. If invalid, `null` is returned.
3. A mapping operation updates all profiles where `p.name === from` to use the new name `to`.
4. The starting profile indicators (`desktop` and `mobile`) are updated using the `follow` helper: if the original start matched `from`, it is set to `to`; otherwise, it remains unchanged.

### Removing a profile
1. Call `QualityProfileEdits.remove(set, name)`.
2. A mapping operation filters out any profile where `p.name === name`.
3. The starting profile indicators (`desktop` and `mobile`) are updated using the `follow` helper: if the original start matched the removed `name`, it is set to `null`; otherwise, it remains unchanged.

### Changing overrides
1. Call `QualityProfileEdits.change(set, name, overrides)`.
2. The method maps over `set.profiles`, finding the profile matching `name`.
3. The found profile's overrides are updated by calling `PreviewQuality.clean(overrides)`.
4. A new `QualityProfileSet` containing the updated profile is returned.

## Changing it
### Adding a new profile name collision logic
1. Modify the loop condition in `QualityProfileEdits.add` to change how sequential names are generated (e.g., using a different suffix format).
2. Ensure the new naming convention is consistent with how profiles are referenced elsewhere in the application.

### Modifying how starting profiles are updated on rename
1. Adjust the logic within the `follow` function in `QualityProfileEdits.rename` to handle more complex starting profile transitions beyond simple replacement.
2. Verify that the resulting `QualityProfileSet` structure remains compatible with consumers of the set.

## Contracts & pitfalls
- The `rename` method returns `null` if the target name is empty or already exists, which must be handled by the caller.
- The `remove` method ensures that if a profile being removed was the designated starting profile for desktop or mobile, the corresponding start value in the returned set becomes `null`.
- `QualityProfileEdits.change` relies on `PreviewQuality.clean` to sanitize incoming `overrides`; invalid overrides will be processed according to that cleaning logic.

## Configuration
No configuration.
