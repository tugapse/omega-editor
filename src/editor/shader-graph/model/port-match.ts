import { NodeDef } from '../nodes/node-definition';
import { PortRef, PortType } from './graph-types';
import { canConnect } from './port-types';

/** A wire dropped onto empty canvas space, waiting for a newly created node to connect to. */
export interface PendingWire {
  /** Which side of the existing node the wire starts from ('out' connects to a new node's input, 'in' to its output). */
  side: 'in' | 'out';
  ref: PortRef;
  type: PortType;
}

/** Resolves a port's compatibility type ('dynamic' accepts any numeric type, represented as 'float'). */
const matchType = (type: PortType | 'dynamic'): PortType => (type === 'dynamic' ? 'float' : type);

/**
 * First port on a newly created node that can connect to a dropped wire, or null if none match.
 * @param def The candidate node definition.
 * @param wire The dropped wire waiting for a connection.
 */
export function matchingPort(def: NodeDef, wire: PendingWire): string | null {
  if (wire.side === 'out') {
    const port = def.inputs.find((p) => canConnect(wire.type, matchType(p.type)));
    return port?.id ?? null;
  }
  const port = def.outputs.find((p) => canConnect(matchType(p.type), wire.type));
  return port?.id ?? null;
}

/** Node types that have no port compatible with the dropped wire (hidden from the palette). */
export function incompatibleNodeTypes(defs: readonly NodeDef[], wire: PendingWire): Set<string> {
  const blocked = new Set<string>();
  for (const def of defs) {
    if (matchingPort(def, wire) === null) blocked.add(def.type);
  }
  return blocked;
}
