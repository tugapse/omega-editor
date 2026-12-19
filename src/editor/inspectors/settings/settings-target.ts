import { Color, NumberRange } from 'omega-game-engine';

type Group = Record<string, unknown>;

/** What an inspector sets: reads and writes the values at 'group.name' of an object. */
export class SettingsTarget {
  constructor(private readonly _root: () => object) {}

  has(at: string): boolean {
    return !!this.find(at);
  }

  get(at: string): unknown {
    const found = this.find(at), value = found?.group[found.key];
    return value instanceof NumberRange ? value.value : value;
  }

  set(at: string, value: number | boolean): void {
    const found = this.find(at);
    if (!found) return;
    const now = found.group[found.key];
    if (now instanceof NumberRange) now.value = Number(value);
    // Some switches are 0 or 1.
    else found.group[found.key] = typeof now === 'number' ? Number(value) : value;
    this.apply();
  }

  setColor(at: string, r: number, g: number, b: number): void {
    const color = this.get(at);
    if (color instanceof Color) color.set(r, g, b, 1);
    this.apply();
  }

  /** Called after each change. */
  apply(): void {}

  private find(at: string): { group: Group; key: string } | null {
    const path = at.split('.'), key = path.pop()!;
    let group = this._root() as Group | undefined;
    for (const name of path) group = group?.[name] as Group | undefined;
    return group && key in group ? { group, key } : null;
  }
}
