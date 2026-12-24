# EventRelay (`editor/shell/pop-out/event-relay.ts`)

This file is responsible for relaying specific DOM events from one browser window to another, ensuring events retain context even when crossing window boundaries.

## Look here to
- How to make the `EventRelay` listen for a different set of events?
- How to modify which element receives the event if the target is the body or root element?
- Where is the logic for copying events between different event types (mouse, key, pointer)?
- How to start and stop the event relay mechanism for a specific window?

## Not here
- The definition of `WINDOW_CONTENT_ATTRIBUTE` is found in [../window/window-contents.service.md](/editor/shell/window/window-contents.service.md).
- The specific event types being relayed are defined in the `RELAYED` array within this file.

## How it works
### Starting Event Relay
1. Call `EventRelay.start(from: Window, to: Document)`.
2. This iterates over the `RELAYED` event types and attaches a listener (`relay`) to the `from` window's document.
3. The returned function, when called, removes all listeners, stopping the relay.

### Passing an Event
1. The `relay` listener calls `EventRelay.pass(event, from, to)`.
2. `EventRelay.copy(event)` creates a new event instance appropriate for the event type (KeyboardEvent, MouseEvent, or PointerEvent).
3. It determines if the event target should be the content element (found via `WINDOW_CONTENT_ATTRIBUTE`) or the original target, specifically checking if the original target was the body or document element.
4. The copied event is dispatched on the `to` document.
5. If the copied event's `defaultPrevented` is true, the original event is prevented from its default action.

## Changing it
### Adjusting Event Types Relayed
1. Modify the `RELAYED` array to include or exclude specific event strings.
2. No other files need modification as this array defines the scope of the relay.

### Altering Event Target Logic
1. Modify the logic inside `EventRelay.pass` where `Object.defineProperty(copy, 'target', ...)` is called to change how the target is determined when the original target is the body or document element.

## Contracts & pitfalls
- The `RELAYED` array dictates the exact set of events that are passed; adding or removing types requires updating this constant.
- The logic relies on `WINDOW_CONTENT_ATTRIBUTE` being correctly defined in [../window/window-contents.service.md](/editor/shell/window/window-contents.service.md) to correctly identify the content element.
- If `copy.defaultPrevented` is true, the original event is prevented, which might override expected behavior if the caller relies on the original event propagating.

## Configuration
No configuration.
