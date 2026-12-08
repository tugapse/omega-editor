## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| NumberRangeInspector | [editor/components/inspector-components/number-range-inspector/number-range-inspector.ts](/editor/components/inspector-components/number-range-inspector/number-range-inspector.ts) |

This component is responsible for rendering and managing a numerical range input interface within the editor environment. Its primary function is to allow users to visually and programmatically adjust a `NumberRange` object, providing both a native slider input and a custom drag-and-drop mechanism for fine-grained control.

It serves as a presentation and interaction layer within the application's inspector panel. It consumes a `NumberRange` object via an `@Input()` and emits changes via the `rangeChange` `@Output()`, integrating directly with the state management system, likely coordinating updates with a parent component that manages the overall editor state or configuration.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `label` | Input | The descriptive text label displayed alongside the range inspector. |
| `range` | Input | The `NumberRange` object whose value is being inspected and modified. |
| `rangeChange` | Output | Emits the updated `NumberRange` object whenever a change occurs. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements two primary interaction modes: standard input handling via `onSliderChange` and `onInputChange`, and a custom label dragging feature initiated by `startLabelDrag`. The dragging logic calculates the change in value based on pixel displacement relative to a fixed range span (`pixelsForFullRange`) and applies clamping and rounding based on `range.step`. All state updates are wrapped within `NgZone.run()` to ensure Angular change detection is triggered correctly.
- **Side Effects:** The component interacts with the DOM/Browser environment by manipulating the global `document.body` style (setting cursor and adding/removing `no-select` class) during label dragging. It also uses `Renderer2` to listen for global `mousemove` and `mouseup` events on the `window`.
- **Error Handling:** The `clampAndRound` method ensures that any calculated value is constrained between `range.min` and `range.max`, and it respects the `range.step` for discrete adjustments.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core` (Component, EventEmitter, Input, Output, ViewChild, ElementRef, Renderer2, OnDestroy, NgZone, ChangeDetectorRef, ChangeDetectionStrategy)
- **Internal:** [omega-game-engine](/omega-game-engine.md)
