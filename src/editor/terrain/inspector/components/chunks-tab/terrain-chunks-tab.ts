import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { tr } from '../../terrain-inspector.utils';

/**
 * @interface ChunkGridCell
 * @description Defines the structure for a single cell within the terrain chunk grid visualization.
 */
interface ChunkGridCell {
  cx: number;
  cz: number;
  state: 'chunk' | 'free' | 'empty';
}

/**
 * @component TerrainChunksTab
 * @description Chunks tab: chunk grid visualization, add/grow/delete chunks, and chunk biome brush.
 * This component visualizes the terrain chunks in a grid format, allowing users to interact with
 * chunk placement, growth, deletion, and biome painting.
 */
@Component({
  selector: 'editor-terrain-chunks-tab',
  imports: [InpectorTogglePanel],
  templateUrl: './terrain-chunks-tab.html',
  styleUrl: './terrain-chunks-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainChunksTab {
  protected readonly tr = tr;

  /**
   * @constructor
   * @param state The service managing the overall terrain inspection state.
   * @param confirmation The service used to display confirmation dialogs to the user.
   */
  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly confirmation: ConfirmationService,
  ) {}

  /**
   * @method cellBiomeColor
   * @description Retrieves the biome color associated with a specific chunk cell's biome ID.
   * @param cx The X coordinate of the chunk.
   * @param cz The Z coordinate of the chunk.
   * @returns The CSS color string for the biome, or an empty string if no biome is assigned.
   */
  cellBiomeColor(cx: number, cz: number): string {
    const c = this.state.terrain.grid.get(cx, cz);
    const b = c && c.biome >= 0 ? this.state.terrainBiomes[c.biome] : undefined;
    return b ? this.state.biomeColor(b, c!.biome) : '';
  }

  /**
   * @method hoverCell
   * @description Updates the state to track the currently hovered cell, typically used for tool interaction.
   * @param c The cell being hovered over, or null if no cell is hovered.
   */
  hoverCell(c: ChunkGridCell | null): void {
    this.state.chunkTool.hover = c && c.state === 'free' ? { cx: c.cx, cz: c.cz } : null;
  }

  /**
   * @getter cells
   * @description Returns a 2D array representing the grid of cells surrounding and under the existing chunks.
   * The grid boundaries are expanded by one unit in all directions from the existing chunk layout.
   * @returns An array of arrays of ChunkGridCell objects representing the grid view.
   */
  get cells(): ChunkGridCell[][] {
    const grid = this.state.terrain.grid;
    const all = grid.all();
    if (!all.length) return [[{ cx: 0, cz: 0, state: 'free' }]];
    const xs = all.map((c) => c.cx);
    const zs = all.map((c) => c.cz);
    const x0 = Math.min(...xs) - 1;
    const x1 = Math.max(...xs) + 1;
    const z0 = Math.min(...zs) - 1;
    const z1 = Math.max(...zs) + 1;
    const free = new Set(grid.freeNeighbours().map(([x, z]) => `${x},${z}`));
    const rows: ChunkGridCell[][] = [];
    for (let z = z0; z <= z1; z++) {
      const row: ChunkGridCell[] = [];
      for (let x = x0; x <= x1; x++) {
        row.push({
          cx: x,
          cz: z,
          state: grid.get(x, z) ? 'chunk' : free.has(`${x},${z}`) ? 'free' : 'empty',
        });
      }
      rows.push(row);
    }
    return rows;
  }

  /**
   * @method cellClicked
   * @description Handles the click event on a grid cell, triggering actions based on the cell's state and current tool mode.
   * @param cell The ChunkGridCell that was clicked.
   */
  cellClicked(cell: ChunkGridCell): void {
    if (this.state.biomeBrush !== null && cell.state === 'chunk') {
      this.state.paintChunkBiome(cell.cx, cell.cz);
      return;
    }
    if (cell.state === 'free') {
      this.state.addOrGrowChunk(cell.cx, cell.cz);
      return;
    }
    if (cell.state !== 'chunk' || this.state.terrain.grid.count <= 1) return;
    this.confirmation.confirm({
      title: tr('dialog.delete_chunk_title'),
      message: tr('dialog.delete_chunk_message', { cx: cell.cx, cz: cell.cz }),
      confirmText: tr('dialog.delete_confirm'),
      cancelText: tr('dialog.delete_cancel'),
    }).subscribe((ok) => {
      if (ok) {
        this.state.terrain.history.clear();
        this.state.terrain.removeChunk(cell.cx, cell.cz);
      }
    });
  }
}