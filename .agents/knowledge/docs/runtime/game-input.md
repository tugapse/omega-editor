# GameInput (`src/runtime/game-input.ts`)

This file manages the binding and state of game inputs, specifically loading action maps and controlling controller rumble when a game session starts or stops.

## Look here to
- How do I load a new set of input action maps for the game engine?
- What needs to happen when the game session begins regarding controller connections?
- How do I ensure controller vibrations stop correctly when the game exits?

## Not here
- The definition of an `Input` or `InputMapConfig` object, which comes from `omega-game-engine`.
- The specific logic for controller reconnection failures, which is handled by a `console.warn`.

## How it works
### Starting the Game Session
1. `GameInput.start(config)` is called, which first calls `GameInput.apply(config)` to load the action map configuration using `Input.loadMap(config)`.
2. It then calls `Input.reconnectControllers()`, handling any potential errors by logging a warning if controllers were already paired.

### Applying Input Configuration
1. `GameInput.apply(config)` is called, which delegates the action map loading to `Input.loadMap(config)`.

### Stopping the Game Session
1. `GameInput.stop()` iterates from player 0 up to `Input.controllers.slotCount - 1`.
2. For each player, it calls `Input.stopRumble(player)`, suppressing any errors during the rumble stop operation.

## Changing it
### Modifying Controller Reconnection Behavior
1. Change the error handling in `GameInput.start(config)` by altering the `.catch()` block on `Input.reconnectControllers()`.

### Changing Rumble Stop Logic
1. Modify `GameInput.stop()` by changing the loop condition or the call to `Input.stopRumble(player)` to affect which controllers are targeted.

## Contracts & pitfalls
- The `InputMapConfig` passed to `start` and `apply` must conform to the structure expected by `Input.loadMap`.
- `GameInput.stop()` relies on `Input.controllers.slotCount` being accurate at the time of the call to determine the range of players to stop rumbling for.

## Configuration
No configuration.
