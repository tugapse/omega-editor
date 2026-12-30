import { PaintedKinds, PlantChannel, TerrainPropEntry } from 'omega-game-engine';
import type { MarkedKind } from 'omega-game-engine';

/** What a channel grows: its library, and grass its own kinds when it has none. */
export interface PlantSource {
  entries: TerrainPropEntry[];
  kinds?: (MarkedKind & { name: string })[];
}

/** One of them, as the brush offers it. */
export interface PlantKind extends MarkedKind {
  /** Its name, or the asset it is drawn from. */
  name?: string;
  asset?: string;
}

/** What the brush of a channel can paint by itself. Changes make new lists: what draws them sees they changed. */
export class PlantKinds {
  static of(channel: PlantChannel, source: PlantSource | undefined): PlantKind[] {
    if (!source) return [];
    const entries = source.entries.filter((e) => e.enabled);
    if (entries.length) return entries.map(({ asset, mark }) => ({ asset, mark }));
    return channel === 'grass' ? (source.kinds ?? []).map(({ name, mark }) => ({ name, mark })) : [];
  }

  /**
   * The mark of one of `of`, given to it now if it had none.
   * @returns The mark, or 0 when there is none left.
   */
  static markOf(source: PlantSource, index: number): number {
    const enabled = source.entries.filter((e) => e.enabled), list: MarkedKind[] = enabled.length ? enabled : (source.kinds ?? []), one = list[index];
    if (!one) return 0;
    if (one.mark) return one.mark;
    const mark = PaintedKinds.free(enabled.length ? source.entries : list);
    if (!mark) return 0;
    if (enabled.length) source.entries = source.entries.map((e) => (e === one ? { ...e, mark } : e));
    else source.kinds = source.kinds!.map((k) => (k === one ? { ...k, mark } : k));
    return mark;
  }
}
