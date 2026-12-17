/**
 * The scene tree's selection: one or more entity ids. The primary one is
 * what the inspector shows (the last clicked); the anchor is where a
 * Shift+click range starts.
 */
export class TreeSelection {
  private ids = new Set<string>();
  primary: string | null = null;
  anchor: string | null = null;

  /**
   * Gets the total number of selected entity IDs.
   * @returns {number} The size of the selection set.
   */
  get size(): number {
    return this.ids.size;
  }

  /**
   * Checks if a specific entity ID is currently selected.
   * @param {string} id The ID of the entity to check.
   * @returns {boolean} True if the ID is in the selection, false otherwise.
   */
  has(id: string): boolean {
    return this.ids.has(id);
  }

  /**
   * Returns the list of selected entity IDs in the order they were added or last modified.
   * @returns {string[]} An array containing all selected IDs.
   */
  list(): string[] {
    return [...this.ids];
  }

  /**
   * Sets the selection to contain only a single specified ID.
   * @param {string | null} id The ID to select, or null to clear the selection.
   */
  only(id: string | null): void {
    this.ids = new Set(id ? [id] : []);
    this.primary = id;
    this.anchor = id;
  }

  /**
   * Toggles the selection state of a given ID (adds it if not present, removes it if present).
   * If the ID is removed and it was the primary selection, the primary selection shifts to the last element in the list.
   * @param {string} id The ID to toggle in the selection.
   */
  toggle(id: string): void {
    if (this.ids.has(id)) {
      this.ids.delete(id);
      if (this.primary === id) this.primary = this.list().at(-1) ?? null;
    } else {
      this.ids.add(id);
      this.primary = id;
    }
    this.anchor = id;
  }

  /**
   * Sets the selection to a range defined by a list of IDs, starting from the current anchor.
   * The anchor remains the starting point for future range selections.
   * @param {string[]} ids An array of entity IDs defining the range.
   * @param {string} id The ID that will become the new primary selection.
   */
  range(ids: string[], id: string): void {
    if (!ids.length) return this.only(id);
    const anchor = this.anchor;
    this.ids = new Set(ids);
    this.primary = id;
    this.anchor = anchor ?? id;
  }

  /**
   * Filters the current selection, keeping only those IDs for which the provided existence function returns true.
   * Updates primary and anchor if they are removed from the selection.
   * @param {(id: string) => boolean} exists A function that tests if an entity ID still exists in the scene.
   */
  keepOnly(exists: (id: string) => boolean): void {
    for (const id of [...this.ids]) if (!exists(id)) this.ids.delete(id);
    if (this.primary && !this.ids.has(this.primary)) this.primary = this.list().at(-1) ?? null;
    if (this.anchor && !this.ids.has(this.anchor)) this.anchor = this.primary;
  }
}