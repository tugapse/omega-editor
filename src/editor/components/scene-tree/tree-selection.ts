/**
 * The scene tree's selection: one or more entity ids. The primary one is
 * what the inspector shows (the last clicked); the anchor is where a
 * Shift+click range starts.
 */
export class TreeSelection {
  private ids = new Set<string>();
  primary: string | null = null;
  anchor: string | null = null;

  get size(): number {
    return this.ids.size;
  }

  has(id: string): boolean {
    return this.ids.has(id);
  }

  /** In selection order. */
  list(): string[] {
    return [...this.ids];
  }

  only(id: string | null): void {
    this.ids = new Set(id ? [id] : []);
    this.primary = id;
    this.anchor = id;
  }

  /** Ctrl+click: adds or takes out one; the primary moves to another one when it is taken out. */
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

  /** Shift+click: the ids from the anchor to here (the anchor stays). */
  range(ids: string[], id: string): void {
    if (!ids.length) return this.only(id);
    const anchor = this.anchor;
    this.ids = new Set(ids);
    this.primary = id;
    this.anchor = anchor ?? id;
  }

  /** Drops the ids that are gone (deleted entities). */
  keepOnly(exists: (id: string) => boolean): void {
    for (const id of [...this.ids]) if (!exists(id)) this.ids.delete(id);
    if (this.primary && !this.ids.has(this.primary)) this.primary = this.list().at(-1) ?? null;
    if (this.anchor && !this.ids.has(this.anchor)) this.anchor = this.primary;
  }
}
