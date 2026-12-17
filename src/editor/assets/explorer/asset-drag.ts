import { DraggedAsset, OMEGA_ASSET_DRAG_TYPE } from '@editor/assets/texture-refs';
import { AssetEntry } from './asset-paths';
import { AssetTree } from './asset-tree';

/** Drag data carrying the keys of the explorer entries being dragged (moves between folders). */
export const OMEGA_ENTRIES_DRAG_TYPE = 'application/x-omega-asset-entries';

/** Drag data carrying a scene entity's uuid (from the scene tree; dropped on the explorer it makes a prefab). */
export const OMEGA_ENTITY_DRAG_TYPE = 'application/x-omega-entity';

/** What a drag over the explorer carries. */
export class AssetDrag {
  /**
   * Checks if the current drag event contains data representing a scene entity.
   * @param event The DragEvent object.
   * @returns True if the drag carries a scene entity, false otherwise.
   */
  static hasEntity(event: DragEvent): boolean {
    return !!event.dataTransfer?.types.includes(OMEGA_ENTITY_DRAG_TYPE);
  }

  /**
   * Retrieves the UUID of the dragged scene entity.
   * @param event The DragEvent object.
   * @returns The scene entity's UUID as a string, or null if not found.
   */
  static entityId(event: DragEvent): string | null {
    return event.dataTransfer?.getData(OMEGA_ENTITY_DRAG_TYPE) || null;
  }

  /**
   * Determines if the target folder accepts a drag operation.
   * Accepts drags containing explorer entries, general files, or scene entities.
   * @param event The DragEvent object.
   * @returns True if the drag is acceptable for the folder, false otherwise.
   */
  static folderAccepts(event: DragEvent): boolean {
    return AssetDrag.hasEntries(event) || AssetDrag.hasFiles(event) || AssetDrag.hasEntity(event);
  }

  /**
   * Checks if the current drag event contains data representing explorer entries.
   * @param event The DragEvent object.
   * @returns True if the drag carries explorer entries, false otherwise.
   */
  static hasEntries(event: DragEvent): boolean {
    return !!event.dataTransfer?.types.includes(OMEGA_ENTRIES_DRAG_TYPE);
  }

  /**
   * Checks if the current drag event contains data representing files from the user's computer.
   * @param event The DragEvent object.
   * @returns True if the drag carries files, false otherwise.
   */
  static hasFiles(event: DragEvent): boolean {
    return !!event.dataTransfer?.types.includes('Files');
  }

  /**
   * Fills the drag data for explorer entries or a single file.
   * Sets data for entry keys (for moves) and optionally for a single asset (for texture/viewport use).
   * @param event The DragEvent object.
   * @param entries An array of AssetEntry objects representing the items being dragged.
   */
  static set(event: DragEvent, entries: AssetEntry[]): void {
    const dt = event.dataTransfer;
    if (!dt) return;
    dt.setData(OMEGA_ENTRIES_DRAG_TYPE, JSON.stringify(entries.map(AssetTree.key)));
    const first = entries[0];
    if (entries.length === 1 && first.kind === 'file') {
      const payload: DraggedAsset = { id: first.id, name: first.name, type: first.type };
      dt.setData(OMEGA_ASSET_DRAG_TYPE, JSON.stringify(payload));
    }
    dt.setData('text/plain', entries.map((e) => e.name).join(', '));
    dt.effectAllowed = 'copyMove';
  }

  /**
   * Retrieves the keys of the explorer entries being dragged.
   * @param event The DragEvent object.
   * @returns An array of entry keys, or an empty array if the drag type is not entries.
   */
  static keys(event: DragEvent): string[] {
    try {
      const raw = event.dataTransfer?.getData(OMEGA_ENTRIES_DRAG_TYPE);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }

  /**
   * Retrieves the asset details of a single-file drag.
   * @param event The DragEvent object.
   * @returns The dragged asset object ({ id, name, type }), or null if no single asset was dragged.
   */
  static asset(event: DragEvent): DraggedAsset | null {
    try {
      const raw = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
      return raw ? (JSON.parse(raw) as DraggedAsset) : null;
    } catch {
      return null;
    }
  }
}

