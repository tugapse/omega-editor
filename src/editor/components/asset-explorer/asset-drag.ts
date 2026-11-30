import { DraggedAsset, OMEGA_ASSET_DRAG_TYPE } from '@editor/scene/texture-refs';
import { AssetEntry, entryKey } from './asset-paths';

/** Drag data carrying the keys of the explorer entries being dragged (moves between folders). */
export const OMEGA_ENTRIES_DRAG_TYPE = 'application/x-omega-asset-entries';

/** Drag data carrying a scene entity's uuid (from the scene tree; dropped on the explorer it makes a prefab). */
export const OMEGA_ENTITY_DRAG_TYPE = 'application/x-omega-entity';

/** True when the drag carries a scene entity. */
export function hasDraggedEntity(event: DragEvent): boolean {
  return !!event.dataTransfer?.types.includes(OMEGA_ENTITY_DRAG_TYPE);
}

/** The dragged scene entity's uuid, or null. */
export function draggedEntityId(event: DragEvent): string | null {
  return event.dataTransfer?.getData(OMEGA_ENTITY_DRAG_TYPE) || null;
}

/** True for drags a folder of the explorer accepts: entries to move, desktop files, scene entities. */
export function folderAcceptsDrag(event: DragEvent): boolean {
  return hasDraggedEntries(event) || hasDraggedFiles(event) || hasDraggedEntity(event);
}

/** True when the drag carries explorer entries. */
export function hasDraggedEntries(event: DragEvent): boolean {
  return !!event.dataTransfer?.types.includes(OMEGA_ENTRIES_DRAG_TYPE);
}

/** True when the drag carries files from the user's computer. */
export function hasDraggedFiles(event: DragEvent): boolean {
  return !!event.dataTransfer?.types.includes('Files');
}

/**
 * Fills the drag data for `entries`: the keys (for moves inside the
 * explorer) and, for a single file, the asset (texture slots, the viewport).
 */
export function setDragData(event: DragEvent, entries: AssetEntry[]): void {
  const dt = event.dataTransfer;
  if (!dt) return;
  dt.setData(OMEGA_ENTRIES_DRAG_TYPE, JSON.stringify(entries.map(entryKey)));
  const first = entries[0];
  if (entries.length === 1 && first.kind === 'file') {
    const payload: DraggedAsset = { id: first.id, name: first.name, type: first.type };
    dt.setData(OMEGA_ASSET_DRAG_TYPE, JSON.stringify(payload));
  }
  dt.setData('text/plain', entries.map((e) => e.name).join(', '));
  dt.effectAllowed = 'copyMove';
}

/** The entry keys of an explorer drag, or [] for any other drag. */
export function draggedKeys(event: DragEvent): string[] {
  try {
    const raw = event.dataTransfer?.getData(OMEGA_ENTRIES_DRAG_TYPE);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/** The dragged asset ({ id, name, type }) of a single-file drag, or null. */
export function draggedAsset(event: DragEvent): DraggedAsset | null {
  try {
    const raw = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    return raw ? (JSON.parse(raw) as DraggedAsset) : null;
  } catch {
    return null;
  }
}
