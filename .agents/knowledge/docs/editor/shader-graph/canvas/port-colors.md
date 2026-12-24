# PortColors (`editor/shader-graph/canvas/port-colors.ts`)

This file defines a constant map, `PORT_COLORS`, that assigns specific hexadecimal color strings to each defined `PortType` used within the shader graph canvas.

## Look here to
- change the default color assigned to a specific `PortType` (e.g., `vec3`)
- find the current color mapping for all shader graph port types
- determine the color used for port dots and links based on type

## Not here
- the definition or structure of `PortType` itself, which is imported from [../model/graph-types.md](/src/editor/shader-graph/canvas/port-colors.ts).

## How it works
Definitions only: no runtime flow. The file exports a constant object, `PORT_COLORS`, which maps every `PortType` enum member to a fixed string representing its color.

## Changing it
### Changing the color for a specific PortType
1. Modify the hexadecimal string value associated with the desired `PortType` key within the `PORT_COLORS` object.

## Contracts & pitfalls
- The colors are hardcoded strings; changing them affects all visual representations of that port type across the canvas.
- Relies on the `PortType` enum structure being stable; if `PortType` adds a new member, this file must be updated to include a color for it.

## Configuration
No configuration.
