import type { TilemapBehaviour } from 'omega-game-engine';

/** What the tile brush does while the tilemap inspector has it on. */
export interface TilePaintState {
  tilemap: TilemapBehaviour;
  /** The tile set frame painted. */
  tile: number;
  /** Clears cells instead (Shift does the same while held). */
  erase: boolean;
  /** Called once a stroke ends, with the cells before and after it, for undo. */
  record: (before: number[], after: number[]) => void;
}
