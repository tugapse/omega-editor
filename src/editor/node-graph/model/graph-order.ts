import { GraphLink } from './graph-types';

/**
 * Whether linking `from` to `to` would close a cycle in the given link set
 * (i.e. `from` already depends on `to`).
 */
export function wouldCycleInLinks(links: readonly GraphLink[], from: string, to: string): boolean {
  if (from === to) return true;
  const sources = new Map<string, string[]>();
  for (const l of links) sources.set(l.to.node, [...(sources.get(l.to.node) ?? []), l.from.node]);
  const seen = new Set<string>();
  const stack = [from];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === to) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(sources.get(id) ?? []));
  }
  return false;
}
