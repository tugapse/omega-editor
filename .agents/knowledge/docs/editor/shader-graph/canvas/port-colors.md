# Port Colors (`editor/shader-graph/canvas/port-colors.ts`)

This file defines a constant mapping that assigns specific hexadecimal color strings to each defined `PortType` within the shader graph canvas.

## Look here to
- change the default color associated with a specific `PortType` (e.g., `vec3`)
- find the predefined color used for a port dot or its connecting links
- see the list of all supported `PortType`s and their default colors

## Not here
- logic for how ports are rendered or drawn on the canvas
- definitions for `PortType` itself (see `../model/graph-types`)

## How it works
Definitions only: no runtime flow. The file exports the constant `PORT_COLORS`, which is a record mapping every `PortType` to a specific color string.

## Changing it
### Changing the color for a specific PortType
1. Modify the string value associated with the target key (e.g., change `'#9aa5b1'` for `float`).
2. Ensure the new color string is a valid hexadecimal color code.

## Contracts & pitfalls
The colors are hardcoded strings; changing them affects the visual representation across the entire shader graph canvas.

## Configuration
No configuration.
