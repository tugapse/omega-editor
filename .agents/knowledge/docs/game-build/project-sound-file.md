# Project Sound File (`src/game-build/project-sound-file.ts`)

This file defines constants for locating and naming the sound settings and filter presets file within a project build directory.

## Look here to
- Where is the standard location for project sound settings files?
- What is the exact filename used for the sound configuration?
- How do I construct the full path to the sound configuration file?

## Not here
- Logic for reading or writing the sound configuration data.
- Definitions of sound settings or filter presets themselves.

## How it works
Definitions only: no runtime flow. This file defines three constants: `PROJECT_SOUND_DIR` ('Build/'), `PROJECT_SOUND_FILE` ('sound.json'), and `PROJECT_SOUND_PATH` which concatenates the directory and file name.

## Changing it
### Changing the build directory location
1. Modify the `PROJECT_SOUND_DIR` constant to the new desired directory path.
2. Update any code that relies on the full path constructed by `PROJECT_SOUND_PATH` to ensure consistency.

## Contracts & pitfalls
- The path construction relies on the concatenation of `PROJECT_SOUND_DIR` and `PROJECT_SOUND_FILE`.
- Any consumer of `PROJECT_SOUND_PATH` must assume the directory structure defined by `PROJECT_SOUND_DIR` exists or will be created by other processes.

## Configuration
No configuration.
