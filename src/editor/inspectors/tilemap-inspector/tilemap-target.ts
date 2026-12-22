import { TilemapBehaviour } from 'omega-game-engine';
import { BehaviourTarget } from '../settings/behaviour-target';

/** The grid's size is changed through the tilemap (it keeps the cells that still fit); the rest as usual. */
const GRID_KEYS: Record<string, 'width' | 'height'> = { gridWidth: 'width', gridHeight: 'height' };

export class TilemapTarget extends BehaviourTarget<TilemapBehaviour> {
  override has(at: string): boolean {
    return at in GRID_KEYS || super.has(at);
  }

  override get(at: string): unknown {
    const side = GRID_KEYS[at];
    return side ? this.behaviour.grid[side] : super.get(at);
  }

  override set(at: string, value: number | boolean | string): void {
    const side = GRID_KEYS[at];
    if (!side) {
      super.set(at, value);
      if (at === 'tileSize' || at === 'columns' || at === 'rows') this.behaviour.refresh();
      return;
    }
    const grid = this.behaviour.grid;
    const n = Math.max(1, Math.min(512, Math.round(Number(value))));
    grid.resize(side === 'width' ? n : grid.width, side === 'height' ? n : grid.height);
    this.behaviour.refresh();
    this.apply();
  }
}
