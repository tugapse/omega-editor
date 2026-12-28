import { INSPECTOR_ATTRIBUTE_SNIPPETS } from '../inspector-attribute-snippets';

/** A name a script could import, as assets/code-editor/auto-import-worker.js gives it. */
export interface ImportableName {
  name: string;
  /** TypeScript's kind: class, function, interface... */
  kind: string;
  /** TypeScript's modifiers, separated by commas: export, declare, deprecated... */
  kindModifiers?: string;
  /** The module it comes from: the engine, or another script ("./Player"). */
  source: string;
  /** TypeScript's own, given back to it to import the name. */
  data: { moduleSpecifier?: string };
}

/** The decorators have suggestions of their own, after `@`; without it their names (min, range...) only get in the way. */
const DECORATORS = new Set(INSPECTOR_ATTRIBUTE_SNIPPETS.map((s) => s.name));

/** Whether a name is worth offering: not a decorator, private or deprecated. */
export function isOffered(entry: ImportableName): boolean {
  return !DECORATORS.has(entry.name) && !entry.name.startsWith('_') && !entry.kindModifiers?.split(',').includes('deprecated');
}

/** Where a name comes from, as the import will say it. */
export function sourceOf(entry: ImportableName): string {
  return entry.data.moduleSpecifier ?? entry.source;
}

/**
 * Among names that match as well: after what the script already has (TypeScript's go up to 15), the
 * project's own scripts first, then the engine's classes and enums, then the rest.
 */
export function sortText(entry: ImportableName): string {
  const rank = sourceOf(entry).startsWith('.') ? 0 : entry.kind === 'class' || entry.kind === 'enum' ? 1 : 2;
  return `16${rank}${entry.name}`;
}
