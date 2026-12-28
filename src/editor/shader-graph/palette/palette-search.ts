/** @fileoverview Finding a node by what the user types: its name, other words for it, or what it does. */
import { NodeDef } from '../nodes/node-definition';
import { nodeDescription, nodeKeywords, nodeLabel } from '../nodes/node-description';

/** Lower case, without accents: "Textura c/ Índice" is found by "indice". */
export function searchable(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/**
 * How well a node answers a search, lower being better; null when it does not.
 * Every word typed has to be somewhere; the worst placed one counts.
 */
export function matchOf(def: NodeDef, query: string): number | null {
  const label = searchable(nodeLabel(def));
  const places = [
    (w: string) => label.startsWith(w),
    (w: string) => label.includes(w),
    (w: string) => searchable(def.label ? '' : def.type).includes(w) || searchable(nodeKeywords(def)).includes(w),
    (w: string) => searchable(nodeDescription(def)).includes(w),
  ];
  let worst = 0;
  for (const word of searchable(query).split(/\s+/).filter(Boolean)) {
    const place = places.findIndex((has) => has(word));
    if (place < 0) return null;
    worst = Math.max(worst, place);
  }
  return worst;
}

/** The nodes that answer a search, the best first; ties keep their order. */
export function searchNodes(defs: readonly NodeDef[], query: string): NodeDef[] {
  return defs
    .map((def) => ({ def, match: matchOf(def, query) }))
    .filter((r): r is { def: NodeDef; match: number } => r.match !== null)
    .sort((a, b) => a.match - b.match)
    .map((r) => r.def);
}
