# BoneNames (`editor/animation/pose/bone-names.ts`)

This file provides static utility methods for finding corresponding bone names across mirrored character models.

## Look here to
- How to convert a bone name from one side (e.g., "LeftArm") to its mirrored counterpart ("RightArm").
- Implement logic to handle bone name mirroring when side indicators (left/right, l/r) are present or absent.
- Understand the `BoneNames.like` helper function for case-insensitive name matching during mirroring.

## Not here
No related concepts are referenced in the MANIFEST.

## How it works
### Mirroring a Bone Name
1. The `BoneNames.mirrored(name)` method is called with an input `name`.
2. It first attempts to replace "left" or "right" substrings using `BoneNames.like` to swap sides if the name contains explicit side indicators.
3. If the name was modified in step 2, the modified name is returned.
4. If no change occurred, it attempts a secondary replacement using a regex to swap 'l'/'r' characters surrounded by delimiters.
5. The final resulting name is returned.

## Changing it
### Adjusting Side-Swapping Logic
1. Modify the replacement logic within `BoneNames.mirrored` to handle new side indicators or naming conventions.
2. If the regex replacement needs adjustment, update the pattern in `BoneNames.mirrored`.
3. Test the new mirroring behavior against known bone name pairs.

## Contracts & pitfalls
- The `mirrored` function relies on specific string patterns (e.g., "left", "right", 'l', 'r') being present or absent in the input `name`.
- The `like` helper function assumes that if the `model` string is fully uppercase, the replacement word should also be fully uppercase.
- The regex replacement in `mirrored` is sensitive to surrounding characters (`^|[._\- :]$`).

## Configuration
No configuration.
